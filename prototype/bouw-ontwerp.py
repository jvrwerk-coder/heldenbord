"""Bouwt heldenbord-ontwerp.html: het ontwerp-sjabloon + engine en invoer uit het prototype.
Draaien vanuit deze map:  python bouw-ontwerp.py"""
L=open('heldenbord-prototype.html',encoding='utf-8').read().split('\n')
assert L[115]=='{' and L[338]=='}' and L[421].startswith('/* ===== Invoer') and L[458]=='}'
eng='\n'.join(L[115:339]); inp='\n'.join(L[421:459])
# HUD-knoppen als icoon voor deze acties
eng=eng.replace('aanval:{naam:"Aanvallen",ic:"sword",','aanval:{naam:"Aanvallen",ic:"sword",img:"btn_attack",').replace('tele:{naam:"Teleporteren",ic:"tele",','tele:{naam:"Teleporteren",ic:"tele",img:"btn_cast",')
t=open('ontwerp-sjabloon.html',encoding='utf-8').read().replace('/*ENGINE*/',eng).replace('/*INPUT*/',inp)
open('heldenbord-ontwerp.html','w',encoding='utf-8').write(t)
print('heldenbord-ontwerp.html gebouwd')
