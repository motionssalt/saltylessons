# Shared layout helpers: the 4x3 number-family gallery wall (1920x1080 canvas)
F={1:(395,230),2:(785,230),3:(1175,230),4:(1565,230),5:(395,480),6:(785,480),7:(1175,480),8:(1565,480),9:(395,730),10:(785,730),11:(1175,730),12:(1565,730)}
def title(k,eid,word,rule='noun'): x,y=F[k]; return (eid,'text',340,48,x,y-82,word,rule)
def specimen(k,eid,word,rule='count'): x,y=F[k]; return (eid,'equation',350,84,x,y+2,word,rule)
def prop(k,eid,word,rule='noun',w=330,h=44,dy=80): x,y=F[k]; return (eid,'shape',w,h,x,y+dy,word,rule)
