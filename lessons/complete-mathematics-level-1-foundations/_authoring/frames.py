# Shared layout: a white stage card centre-screen and a rail of twelve small chips along the top.
def chip_x(k): return 230+130*(k-1)
def title(eid,word,rule='noun'): return (eid,'text',800,70,960,300,word,rule)
def specimen(eid,word,rule='count'): return (eid,'equation',1000,120,960,470,word,rule)
def prop(eid,word,rule='noun',w=900,h=150,dy=0,y=650): return (eid,'shape',w,h,960,y+dy,word,rule)
def hero(eid,word,rule='noun',w=900,h=260,y=520): return (eid,'shape',w,h,960,y,word,rule)
