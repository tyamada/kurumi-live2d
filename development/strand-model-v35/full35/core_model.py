"""Read drawable geometry and evaluate parameter values with Cubism Core."""
import argparse
import ctypes as ct
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile

CORE = Path('/Applications/Live2D Cubism 5.3/res/libLive2DCubismCoreJNI.dylib')
class Model:
    def __init__(self, core, path):
        self.core = ct.CDLL(str(core))
        data = path.read_bytes()
        ptr, uint = ct.c_void_p,ct.c_uint32
        self.moc_buffer = ct.create_string_buffer(len(data)+63)
        address = (ct.addressof(self.moc_buffer)+63)&-64
        ct.memmove(address,data,len(data))
        assert self.call('HasMocConsistency',ct.c_int,(ptr,uint),address,len(data))
        moc = self.call('ReviveMocInPlace',ptr,(ptr,uint),address,len(data))
        size = self.call('GetSizeofModel',uint,(ptr,),moc)
        self.model_buffer = ct.create_string_buffer(size+15)
        self.model = self.call('InitializeModelInPlace',ptr,(ptr,ptr,uint),
                               moc,(ct.addressof(self.model_buffer)+15)&-16,size)
        assert self.model
        self.ids = self.names('Drawable')
        self.parameters = {name:i for i,name in enumerate(self.names('Parameter'))}
        self.values = self.read('GetParameterValues',ct.POINTER(ct.c_float))
        self.defaults = tuple(self.values[i] for i in range(len(self.parameters)))
        self.opacity = self.read('GetDrawableOpacities',ct.POINTER(ct.c_float))
        self.positions = self.read('GetDrawableVertexPositions',ct.POINTER(ct.POINTER(ct.c_float)))
        self.counts = self.read('GetDrawableVertexCounts',ct.POINTER(ct.c_int))

    def call(self,name,result,signature,*args):
        f=getattr(self.core,'csm'+name)
        f.restype=result
        f.argtypes=signature
        return f(*args)

    def read(self,name,result):
        return self.call(name,result,(ct.c_void_p,),self.model)

    def names(self,kind):
        count=self.read('Get'+kind+'Count',ct.c_int)
        ids=self.read('Get'+kind+'Ids',ct.POINTER(ct.c_char_p))
        return [ids[i].decode() for i in range(count)]

    def pose(self,values):
        for i,value in enumerate(self.defaults):
            self.values[i]=value
        for name,value in values.items():
            self.values[self.parameters[name]]=value
        self.read('UpdateModel',None)
