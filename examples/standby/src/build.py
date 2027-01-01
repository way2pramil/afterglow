# Joins the source files into one page: python build.py
import os
d=os.path.dirname(os.path.abspath(__file__))
r=lambda n: open(os.path.join(d,n),encoding='utf-8').read()
h=r('index.src.html')
for tag,f in (('/*DATA*/','data.js'),('/*SCENE*/','scene.js'),('/*APP*/','app.js')):
    assert h.count(tag)==1,tag
    h=h.replace(tag,r(f))
open(os.path.join(d,'..','index.html'),'w',encoding='utf-8',newline='\n').write(h)
print(len(h)//1024,'KB')
