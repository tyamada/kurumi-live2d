set -e
RES="/Applications/Live2D Cubism 5.3/res"
javac -d classes -proc:none -cp "$RES/*" Sleeve.java
java -Xmx4g -Djava.awt.headless=true -Djava.library.path="$RES" -cp "classes:$RES/*" kurumi.Sleeve > build.log 2>&1
