package kurumi;
import java.awt.geom.AffineTransform;
import java.io.File;
import java.nio.file.*;
import java.util.*;
import javax.imageio.ImageIO;
import com.live2d.cubism.doc.model.CModelSource;
import com.live2d.cubism.doc.model.drawable.artMesh.*;
import com.live2d.cubism.doc.model.deformer.warp.*;
import com.live2d.cubism.doc.model.deformer.rotation.*;
import com.live2d.cubism.doc.model.exporter.*;
import com.live2d.cubism.doc.model.extension.textureInput.*;
import com.live2d.cubism.doc.model.id.*;
import com.live2d.cubism.doc.model.interpolator.*;
import com.live2d.cubism.doc.model.param.CParameterSource;
import com.live2d.cubism.doc.model.texture.modelImage.CModelImage;
import com.live2d.cubism.doc.model.texture.textureAtlas.CTextureAtlas;
import com.live2d.graphics.CImageResource;
import com.live2d.graphics3d.editableMesh.*;
import com.live2d.type.*;
import com.live2d.doc.CoordType;
class Sleeve {
    static final String NAME = "KurumiFull35";
    static final CDeformerGuid ROOT = CDeformerGuid.Companion.a();
    static final CoordType CANVAS = new CoordType("Canvas");
    static final CoordType LOCAL = new CoordType("DeformerLocal");

    record Sprite(String name,float x,float y,float scale,int w,int h){}
    record Form(float[] xy,int order,float opacity,CoordType coord,List<Integer> keys){}
    record Key(CParameterSource parameter,List<Float> values,KeyformBindingSource reference){}

    static void setKeys(CArtMeshSource mesh,List<Key> keys,List<Form> forms){
        var grid=new KeyformGridSource(mesh);
        mesh.setKeyformGridSource(grid);
        mesh.getKeyforms().clear();
        for(var k:keys){
            var binding=new KeyformBindingSource(grid);
            binding.setParameterGuid(k.parameter.getGuid());
            binding.setInterpolationType(k.reference==null?InterpolationType.LINEAR:k.reference.getInterpolationType());
            binding.setKeys(new ArrayList<>(k.values));
            grid.getKeyformBindings().add(binding);
        }
        forms.sort((a,b)->{
            for(int i=a.keys.size()-1;i>=0;i--){
                int result=Integer.compare(a.keys.get(i),b.keys.get(i));
                if(result!=0)return result;
            }
            return 0;
        });
        for(var f:forms){
            var form=new CArtMeshForm(mesh,f.order,f.opacity,f.xy,f.coord);
            mesh.getKeyforms().add(form);
            var key=new ArrayList<KeyOnParameter>();
            for(int i=0;i<f.keys.size();i++)key.add(new KeyOnParameter(grid.getKeyformBindings().get(i),f.keys.get(i)));
            grid.getKeyformsOnGrid().add(new KeyformOnGrid(new KeyformGridAccessKey(key),form.getGuid()));
        }
    }

    static CArtMeshSource sprite(CModelSource model,CTextureAtlas atlas,Sprite art,int tx,int ty,int rows,int cols,float[] artPoints) throws Exception {
        var loaded=images.get(art.name);
        var buffered=new java.awt.image.BufferedImage(loaded.getWidth(),loaded.getHeight(),java.awt.image.BufferedImage.TYPE_INT_ARGB);
        var graphics=buffered.createGraphics();
        graphics.setComposite(java.awt.AlphaComposite.Src);
        graphics.drawImage(loaded,0,0,null);
        graphics.dispose();
        var image=CModelImage.Companion.a(model,art.name,new CImageResource(buffered,false),"KurumiFull35.psd",new CModelImageGuid(UUID.randomUUID()));
        var entry=new CTextureAtlas.ModelImageEntry(atlas,image.getGuid(),new CAffine());
        entry.setupWithModelImageLocalToAtlasTransform(new CAffine(AffineTransform.getTranslateInstance(tx,ty)));
        atlas.getModelImages().add(entry);

        var mesh=new CArtMeshSource(model);
        mesh.setId(new CDrawableId(art.name));
        mesh.setLocalName(art.name);
        mesh.setTargetDeformerGuid(ROOT);
        model.addParameterControllableSource(mesh);
        model.getRootPart().addChild(mesh,model.getRootPart().getChildren().size());
        var extension=new CTextureInputExtension(mesh);
        mesh.addExtension(extension,mesh.getExtensions().size());
        var input=new CTextureInput_ModelImage(extension,image);
        extension.addTextureInput(input);
        var region=new CTextureInput_TextureAtlasRegion(extension,atlas);
        var transform=new AffineTransform();
        transform.translate(art.x-tx*art.scale,art.y-ty*art.scale);
        transform.scale(art.scale,art.scale);
        region.setAtlasLocalToCanvasTransform(new CAffine(transform));
        extension.addTextureInput(region);
        extension.setCurrentTextureInputData(region);
        mesh.setVisible(true);
        mesh.setTextureState(com.live2d.cubism.doc.model.drawable.TextureState.TEXTURE_ATLAS);

        var pos=new float[(rows+1)*(cols+1)*2];
        var uvs=pos.clone();
        var edges=new GEditableMesh2();
        edges.setCoordType(CANVAS);
        edges.setUseDelaunayTriangulation(false);
        var tris=new ArrayList<Integer>();
        for(int row=0;row<=rows;row++)for(int col=0;col<=cols;col++){
            int at=row*(cols+1)+col;
            uvs[at*2]=artPoints[at*2];
            uvs[at*2+1]=artPoints[at*2+1];
            edges.addPoint(uvs[at*2],uvs[at*2+1],MPoint2.PointType.NORMAL,at+1);
            if(col>0)edges.addEdge(at-1,at,MEdge.EdgeType.USER_TRIANGULATION,false,false);
            if(row>0)edges.addEdge(at-cols-1,at,MEdge.EdgeType.USER_TRIANGULATION,false,false);
            if(row>0 && col>0){
                int top=at-cols-1, diagonal=top-1;
                edges.addEdge(diagonal,at,MEdge.EdgeType.USER_TRIANGULATION,false,false);
                tris.addAll(List.of(diagonal,at,top,diagonal,at-1,at));
            }
        }
        edges.setNextPointUid(pos.length/2+1);
        mesh.setEditableMesh(edges);
        mesh.setPositions(uvs.clone());
        mesh.setUvs(uvs);
        mesh.setIndices(tris.stream().mapToInt(Integer::intValue).toArray());
        return mesh;
    }



    static Key parameter(CModelSource model,String id,String label,float min,float max,float neutral) {
        var parameter = new CParameterSource(new CParameterId(id),label,min,max,neutral,
            "",null,CParameterSource.Type.NORMAL);
        model.getParameterSourceSet().add(parameter,model.getParameterSourceSet().getSources().size());
        model.getRootParameterGroup().add(parameter,model.getRootParameterGroup().getChildGuids().size());
        return new Key(parameter, min == neutral ? List.of(min,max) : List.of(min,neutral,max), null);
    }

    static float[] points(float x,float y,float w,float h,int rows,int cols) {
        float[] p=new float[(rows+1)*(cols+1)*2];
        for(int r=0;r<=rows;r++) for(int c=0;c<=cols;c++) {
            int i=2*(r*(cols+1)+c);
            p[i]=x+w*c/cols;
            p[i+1]=y+h*r/rows;
        }
        return p;
    }
    static float[] dimensions(String[] cells) {
        float[] values=new float[cells.length];
        for(int i=0;i<cells.length;i++) values[i]=Float.parseFloat(cells[i]);
        return values;
    }
 static Map<String,java.awt.image.BufferedImage> images=new HashMap<>();
 static Key param(CModelSource m,String id,String label,Float...v){
 return new Key(parameter(m,id,label,0,v[v.length-1],0).parameter,List.of(v),null);}
    static CDeformerGuid warp(CModelSource model,CDeformerGuid parent,String name,
                                     Key view,Key key,int rows,int cols,List<float[]> points,List<Float> opacities) {
        var warp=new CWarpDeformerSource(model);
        warp.setId(new CDeformerId(name));
        warp.setLocalName(name);
        warp.setTargetDeformerGuid(parent);
        model.getDeformerSourceSet().add(warp,model.getDeformerSourceSet().getSources().size());
        model.getRootPart().addChild(warp,model.getRootPart().getChildren().size());
        warp.setRow(rows);
        warp.setCol(cols);
        var grid=new KeyformGridSource(warp);
        warp.setKeyformGridSource(grid);
        warp.getKeyforms().clear();
        for(var k:List.of(view,key)){
            var binding=new KeyformBindingSource(grid);
            binding.setParameterGuid(k.parameter.getGuid());
            binding.setInterpolationType(InterpolationType.LINEAR);
            binding.setKeys(new ArrayList<>(k.values));
            grid.getKeyformBindings().add(binding);
        }
        int count=view.values.size();
        for(int at=0;at<key.values.size()*count;at++){
            int i=at;
            var form=new CWarpDeformerForm(warp,null,LOCAL);
            form.setPositions(points.get(at));
            form.setOpacity(opacities.get(at));
            warp.getKeyforms().add(form);
            grid.getKeyformsOnGrid().add(new KeyformOnGrid(
                new KeyformGridAccessKey(List.of(new KeyOnParameter(grid.getKeyformBindings().get(0),at%count), new KeyOnParameter(grid.getKeyformBindings().get(1),at/count))),form.getGuid()));
        }
        return warp.getGuid();
    }
    static float[] scaling;
    static CDeformerGuid rotation(CModelSource model,CDeformerGuid parent,String name,Key view,Key key,
                                     float[] xs,float[] ys,float[] angles,float handle) {
        var rot=new CRotationDeformerSource(model);
        rot.setId(new CDeformerId(name));
        rot.setLocalName(name);
        rot.setTargetDeformerGuid(parent);
        rot.setBaseAngle(0);
        rot.setHandleLengthOnCanvas(handle);
        model.getDeformerSourceSet().add(rot,model.getDeformerSourceSet().getSources().size());
        model.getRootPart().addChild(rot,model.getRootPart().getChildren().size());
        var grid=new KeyformGridSource(rot);
        rot.setKeyformGridSource(grid);
        rot.getKeyforms().clear();
        for(var k:List.of(view,key)){
            var binding=new KeyformBindingSource(grid);
            binding.setParameterGuid(k.parameter.getGuid());
            binding.setInterpolationType(InterpolationType.LINEAR);
            binding.setKeys(new ArrayList<>(k.values));
            grid.getKeyformBindings().add(binding);
        }
        int count=view.values.size();
        for(int at=0;at<key.values.size()*count;at++){
            int i=at;
            var form=new CRotationDeformerForm(rot,null,parent.equals(ROOT)?CANVAS:LOCAL);
            form.setOriginX(xs[i]);
            form.setOriginY(ys[i]);
            form.setAngle(angles[i]);
            form.setScale(scaling==null?1:scaling[i]);
            form.setOpacity(1);
            rot.getKeyforms().add(form);
            grid.getKeyformsOnGrid().add(new KeyformOnGrid(
                new KeyformGridAccessKey(List.of(new KeyOnParameter(grid.getKeyformBindings().get(0),at%count), new KeyOnParameter(grid.getKeyformBindings().get(1),at/count))),form.getGuid()));
        }
        return rot.getGuid();
    }

static Key action;
static void motion(CArtMeshSource mesh,String id,Key view,int order)throws Exception{
 var forms=new ArrayList<Form>();int k=0;
 try(var in=new java.io.DataInputStream(new java.io.BufferedInputStream(new java.io.FileInputStream(id+".bin")))){
 int len=in.readInt();
 for(int t=0;t<action.values.size();t++)for(int v=0;v<=90;v++){
 var xy=new float[len];for(int j=0;j<len;j++)xy[j]=in.readFloat();
 forms.add(new Form(xy,id.startsWith("Pleat") && v>=23 && v<=57?order-255:order,id.equals("LeftShoulder")?Math.max(0f,Math.min(1f,(43-v)/20f)):1f,CANVAS,List.of(v,t)));
 }}
 setKeys(mesh,List.of(view,action),forms);
}
static CDeformerGuid pivot(CModelSource model,Key view,String id)throws Exception{
 int n=action.values.size()*91;float[] x=new float[n],y=x.clone(),a=x.clone();scaling=x.clone();
 var lines=Files.readAllLines(Path.of(id+".pivot"));
 for(int i=0;i<n;i++){var row=dimensions(lines.get(i).split("\t"));x[i]=row[0];y[i]=row[1];a[i]=row[2];scaling[i]=row[3];}
 var result=rotation(model,ROOT,"Pivot"+id,view,action,x,y,a,40);scaling=null;return result;
}
public static void main(String[] args)throws Exception{
 com.live2d.graphics.filter.CubismStaticFilterLibrary.INSTANCE.initFilter();
 var model=new CModelSource("くるみ 説明 上半身",false);
 model.getCanvas().setPixelSize(2760,3720);
 var atlasL=new CTextureAtlas(model,"Left25",2048,2048);model.getTextureManager().addTextureAtlas(atlasL,0);
 var atlasR=new CTextureAtlas(model,"Right27",2048,2048);model.getTextureManager().addTextureAtlas(atlasR,1);
 var arm=new CTextureAtlas(model,"Arm",2048,2048);model.getTextureManager().addTextureAtlas(arm,2);var leg=new CTextureAtlas(model,"Lower",2048,2048);model.getTextureManager().addTextureAtlas(leg,3);var pages=List.of(atlasL,atlasR,arm,leg);
 var key=new Float[91];for(int i=0;i<=90;i++)key[i]=(float)i;
 var view=new Key(parameter(model,"ParamView","視点",0,90,0).parameter,List.of(key),null);
 var steps=new Float[19];for(int i=0;i<19;i++)steps[i]=i/12f;action=param(model,"ParamExplain","待機・説明・掌返し",steps);
 var vk=new Float[31];for(int j=0;j<=30;j++)vk[j]=3f*j;
 var small=new Key(view.parameter,List.of(vk),null);
 {String dir="../hand25";
 var fingers=new Key[5];var labels=List.of("親指","人差し指","中指","薬指","小指");
 var keys=new Float[25];for(int i=0;i<25;i++)keys[i]=i/24f;
 for(int j=0;j<5;j++)fingers[j]=param(model,"ParamLCurl"+List.of("Thumb","Index","Middle","Ring","Little").get(j),"左"+labels.get(j),keys);
 var joints=new HashMap<String,CDeformerGuid>();
 for(int d=0;d<5;d++){
  var parent=pivot(model,view,"L"+d);
  for(int j=0;j<3;j++){
   var id=List.of("Thumb","Index","Middle","Ring","Little").get(d)+j;
   var data=Files.readAllLines(Path.of(dir,id+".grid"));
   float[] x=new float[775],y=x.clone(),a=x.clone();
   for(int k=0;k<775;k++){var v=dimensions(data.get(k).split("\t"));x[k]=v[0];y[k]=v[1];a[k]=v[2];}
   if(j==0)for(int k=774;k>=0;k--){x[k]-=x[k%31];y[k]-=y[k%31];}
   parent=rotation(model,parent,"RotL"+id,small,fingers[d],x,y,a,40);
   joints.put(id,parent);
  }
 }
 int index=0;
 for(String line:Files.readAllLines(Path.of(dir,"layout.tsv"))){

  String[] f=line.split("\t");String id=f[0];if(index==10){index++;continue;}var a=dimensions(Arrays.copyOfRange(f,1,10));
  int w=(int)a[2],h=(int)a[3],r=(int)a[6],c=(int)a[7];
  var rows=index>=11?List.<String>of():Files.readAllLines(Path.of(List.of("Shirt","LCuff","LSleeve","LForearm","LUpper","WaistCover").contains(id)?".":dir,id+".tsv"));
  images.put("L"+id,ImageIO.read(new File(dir,id+".png")));
  var mesh=sprite(model,atlasL,new Sprite("L"+id,a[0],a[1],1,w,h),(int)a[4],(int)a[5],r,c,points(a[0],a[1],w,h,r,c));
  var forms=new ArrayList<Form>();
  if(index<11){
   motion(mesh,"L"+id,view,0+(int)a[8]);
  } else {
   var grids=new ArrayList<float[]>();
   for(String row:Files.readAllLines(Path.of(dir,id+".grid")))grids.add(dimensions(row.split("\t")));
   var parent=warp(model,joints.get(id.replace("Ink","").replace("Fill","")),"SpaceL"+id,small,fingers[(index-11)/6],r,c,grids,Collections.nCopies(775,1f));
   mesh.setTargetDeformerGuid(parent);
   forms.add(new Form(points(0,0,1,1,r,c),(int)a[8],1,LOCAL,List.of()));
   setKeys(mesh,List.of(),forms);
  }
  index++;
 }
 }
 {String dir="../right27";
 var fingers=new Key[5];var labels=List.of("親指","人差し指","中指","薬指","小指");
 var keys=new Float[25];for(int i=0;i<25;i++)keys[i]=i/24f;
 for(int j=0;j<5;j++)fingers[j]=param(model,"ParamRCurl"+List.of("Thumb","Index","Middle","Ring","Little").get(j),"右"+labels.get(j),keys);
 var joints=new HashMap<String,CDeformerGuid>();
 for(int d=0;d<5;d++){
  var parent=pivot(model,view,"R"+d);
  for(int j=0;j<3;j++){
   var id=List.of("Thumb","Index","Middle","Ring","Little").get(d)+j;
   var data=Files.readAllLines(Path.of(dir,id+".grid"));
   float[] x=new float[775],y=x.clone(),a=x.clone();
   for(int k=0;k<775;k++){var v=dimensions(data.get(k).split("\t"));x[k]=v[0];y[k]=v[1];a[k]=v[2];}
   if(j==0)for(int k=774;k>=0;k--){x[k]-=x[k%31];y[k]-=y[k%31];}
   parent=rotation(model,parent,"RotR"+id,small,fingers[d],x,y,a,40);
   joints.put(id,parent);
  }
 }
 int index=0;
 for(String line:Files.readAllLines(Path.of(dir,"layout.tsv"))){
  String[] f=line.split("\t");String id=f[0];var a=dimensions(Arrays.copyOfRange(f,1,10));
  int w=(int)a[2],h=(int)a[3],r=(int)a[6],c=(int)a[7];
  var rows=index>=4?List.<String>of():Files.readAllLines(Path.of(List.of("Shirt","LCuff","LSleeve","LForearm","LUpper","WaistCover").contains(id)?".":dir,id+".tsv"));
  images.put("R"+id,ImageIO.read(new File(dir,id+".png")));
  var mesh=sprite(model,atlasR,new Sprite("R"+id,a[0],a[1],1,w,h),(int)a[4],(int)a[5],r,c,points(a[0],a[1],w,h,r,c));
  var forms=new ArrayList<Form>();
  if(index<4){
   motion(mesh,"R"+id,view,700+(int)a[8]);
  } else {
   var grids=new ArrayList<float[]>();
   for(String row:Files.readAllLines(Path.of(dir,id+".grid")))grids.add(dimensions(row.split("\t")));
   var parent=warp(model,joints.get(id.replace("Ink","").replace("Fill","")),"SpaceR"+id,small,fingers[(index-4)/6],r,c,grids,Collections.nCopies(775,1f));
   mesh.setTargetDeformerGuid(parent);
   forms.add(new Form(points(0,0,1,1,r,c),700+(int)a[8],1,LOCAL,List.of()));
   setKeys(mesh,List.of(),forms);
  }
  index++;
 }
 }
 for(String line:Files.readAllLines(Path.of("arm.tsv"))){
  String[] f=line.split("\t");String id=f[0];var a=dimensions(Arrays.copyOfRange(f,1,10));
  int w=(int)a[2],h=(int)a[3],r=(int)a[6],c=(int)a[7];
  images.put(id,ImageIO.read(new File(id+".png")));
  var mesh=sprite(model,arm,new Sprite(id,a[0],a[1],1,w,h),(int)a[4],(int)a[5],r,c,points(a[0],a[1],w,h,r,c));
  var forms=new ArrayList<Form>();
  var rows=Files.readAllLines(Path.of(id+".tsv"));
  motion(mesh,id,view,id.equals("LeftShoulder")?550:(int)a[8]);
 }
for(String line:Files.readAllLines(Path.of("lower.tsv"))){
  String[] f=line.split("\t");String id=f[0];var a=dimensions(Arrays.copyOfRange(f,1,10));
  int w=(int)a[2],h=(int)a[3],r=(int)a[6],c=(int)a[7];
  images.put(id,ImageIO.read(new File(id+".png")));
  var mesh=sprite(model,leg,new Sprite(id,a[0],a[1],1,w,h),(int)a[4],(int)a[5],r,c,points(a[0],a[1],w,h,r,c));
  var forms=new ArrayList<Form>();

  motion(mesh,id,view,(int)a[8]);
 }
        var progress=Class.forName("com.live2d.util.a.a");
        var zero=progress.getMethod("e").invoke(null);
        for(var page:pages) page.getClass().getMethod("updateTexture",boolean.class,boolean.class,progress)
            .invoke(page,true,true,zero);
        model.updateModelInstances();
        var output=new File(NAME+".cmo3");
        if(!model.saveModel(output,false)) throw new IllegalStateException("CMO3 save failed");
        var reloaded=CModelSource.Companion.a(output,false);
        var settings=new CMocExportSetting();
        settings.setExportFormat(CMocExportFormat.V5_00_00);
        settings.setExportInvisiblePart(true);
        settings.setExportInvisibleArtMesh(true);
        settings.setOriginX(1380);
        settings.setOriginY(1860);
        settings.setPixelsPerUnit(1000);
        var exporter=new com.live2d.cubism.doc.model.exporter.x();
        exporter.a(settings);
        var pack=(dE) exporter.getClass().getMethod("a",CModelSource.class,progress)
            .invoke(exporter,reloaded,zero);
        var bytes=new byte[pack.a().size()];
        for(int i=0;i<bytes.length;i++) bytes[i]=pack.a().get(i);
        Files.write(Path.of(NAME+".moc3"),bytes);
        Files.writeString(Path.of(NAME+".cdi3.json"),new CDisplayInfoJsonParser().a(reloaded,true,true));
        for(int i=0;i<pack.b().size();i++) pack.b().get(i).getImage().writeImage(new File("texture_"+i+".png"));
        System.out.println("EXPORTED");
        System.exit(0);
    }
}
