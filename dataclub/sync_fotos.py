# -*- coding: utf-8 -*-
import json,io,unicodedata,re,collections,sys
SRC="/home/claude/patch/todas_fotos.json"
files=json.load(open(SRC)); d={}
print("imagenes:",len(files))

CAM="1cHaOaqYMxX4ExKDAMX-24beht-0JvXeH"; SHO="1prGIWi5DfB9TN4U6nd7ksUsYb5GFsqvj"
# id de carpeta -> (nombre, seccion)
F={
 "11rMVTsay-X5dR1v0MrBw8hS2-37tl2tb":("Racing titular estandar",CAM),
 "1f2f45rdEnqimxrIWvbzpu8_a4Pach-4a":("Real Madrid suplente Valverde estandar",CAM),
 "1r-Tp2vcQtOPHUTAwi9QsY5e5aOot2Ga-":("Atletico Madrid titular",CAM),
 "1bdg_WnHD5_2BjItfIBjvusrh_abqvsoO":("PSG suplente",CAM),
 "1fL1XHgc5ysHjCQHsAojLSGmsSkx0m8Fx":("United titular",CAM),
 "13Vog59kWzrVAaGkHSdLHZzZ3H1VL8vU9":("River suplente estandar",CAM),
 "19-JAVgq12mLAdGRpG-zXBkUPxbjkRtA2":("Barcelona titular Yamal estandar",CAM),
 "13fOCmPHit3fDa2pVHmJZJ8M-5X__v33A":("United retro rojo",CAM),
 "1VRwSr-sAKNVbi-EwKMvWv0zOOA7nQyi-":("Arsenal titular",CAM),
 "16AyNL-KvnZM_DebQPCz3rrqP4_kcZjzJ":("Boca Juniors titular",CAM),
 "1bzkCxAJZWZWjKLMhRWvpMvTgdiqWifT0":("Roma titular",CAM),
 "1qT7LKAE4utTU3vdwOnpKs3LAkh1vdeEP":("Boca suplente estandar",CAM),
 "1IRneLA-wYVfVnMv0co7J58UHLRgWQaYi":("Portugal Ronaldo estandar",CAM),
 "1OBDvse-6QaaPBFGtcTP92N6pVyaw4bDm":("Liverpool suplente",CAM),
 "1Mo0BWqX3Ivzi-6zAKyhy4RstU54ZbZWC":("Brasil titular",CAM),
 "1bIxViVtYmSehqYIHi5uQYjtyv2Hu2ZBF":("Espana titular",CAM),
 "1ntdyDc5mDd3EEgcI7u4P42TS5bc3SmMU":("Real Madrid titular",CAM),
 "12fhxiaTfyfIm0JqHfdGDEKGbUZlntcsc":("United Retro blanca",CAM),
 "11U3RBTqIdL1ec9c8c-TmbVpLkSYTTTlH":("Milan titular",CAM),
 "1nzwBIcKUYuYlVRxxWBNAURD8Fv2tVbuH":("River titular estandar",CAM),
 "1mIuQj2iFUsT66oSRCvGm6lFKjjc0bPNQ":("Juventus titular",CAM),
 "1Z88R0aDQ_I0PmKMuVJIsE6cU52fB4Yjg":("Manchester City Enzo estandar",CAM),
 "11s6wsv-AKRjx5NGwD99vCRhKGnIoTEPM":("Inter suplente",CAM),
 "14oJ5j-F6oXN83W_t3n0bLiqXHRZdBOM2":("Barcelona titular",CAM),
 "1aGF3n4BFrVOvm4-QB3UUCmveg4G_AivJ":("Portugal titular",CAM),
 "1WgQE3OOjZCKpvPHKHAlBIo846DHTf2G-":("Chelsea suplente estandar",CAM),
 "1DJ3nTSeWmHdZY1zxrMAHaUycvGzNb4_S":("Inter titular",CAM),
 "1dhVkm3q5_hCpPcIG_3gAp7A7sc15jGBD":("Chelsea titular",CAM),
 "1PSUNZk4fP-ayqP-dkJimE-_q_MdvIFXR":("Boca Juniors titular estandar",CAM),
 "122mi2Ova0FwvblqAcYgjRNuzfC3ZkFfi":("Portugal",SHO),
 "1sSTOAoqwjz6FEbm3wMehTF8o1Ih6lZwh":("Totenham",SHO),
 "11jzjkJbhX53RmepHewrTf_JD_du6qVc1":("United blanco",SHO),
 "1kICVwGhko5tfyvjOzKuJiU7RVmiFmnst":("PSG",SHO),
 "1F_tRjcvDR8HxOIHRX1HzQ8MnofkeoqrA":("Real Madrid",SHO),
 "1pn4E0lH5lEaCiAdXwFUvASyjnCAKIkwX":("Espana 19",SHO),
 # copias de fotos del proveedor (.webp), provisorias
 "1Djim2IEbUg0kDIteiLY05C6hjZ7G6Pwp":("Bayern titular",CAM),
 "16qEmluqwc9DxM6DWVMjs7d0Zt0Vu7px4":("River titular 26-27",CAM),
 "1b9lPM6rutAQWI-GZkFNxNts0Acd3vEuq":("Manchester City titular 26-27",CAM),
 "1sm4p2aCXbRp5Sb8YajvPBF43NTxoQM6K":("Arsenal alternativa",CAM),
 "1SqopFxrNMtn9FsWqU4TW6GNYBin4iGz0":("Argentina retro 2006",CAM),
 "1sGkOEnihg4eKw8mDf2fyKTMex_y-gT1S":("Real Madrid retro 2006 blanca",CAM),
 "1mugPxzD4opgNTebcc_pin5wEc05wHskJ":("Boca retro Quilmes",CAM),
 "1WG1XmlUapOac4FYlzvZqPakwuEgYF3Q5":("Boca retro Pepsi",CAM),
 "1jDwi1Qj5H5VQ-V0ZdbVhy3OWzqTYnpfz":("River tricolor 26-27",CAM),
 "1Z0hPXJXcTh-_iStNWqieX5FnzzHTxD8J":("Boca alternativa 26-27",CAM),
 "1Rfep-Xe0fo8LGB9ya3L2JVwZhcHly00F":("Boca 120 aniversario",CAM),
 "1pbJTl7CuxrCa7OKjhFtEMmOuNyBAVrfS":("Milan retro Kaká",CAM),
 "129eg8BhmQvUW27uI2vesDZMfdw68Fbet":("Liverpool retro Gerrard",CAM),
 "16wZeHJ6xQ8Yau1Lpfbm4QX30oLHMx6R9":("United retro Tevez",CAM),
 "1JOEWDxyQ1PYpu2MW0hxQs9tjdUMBmJTG":("Noruega titular Haaland estándar",CAM),
 "1oArboMiJKmdNICS1drZ5yZBnZ2Nvsi2x":("Real Madrid alternativa verde estándar",CAM),
 "1sJp6pRct2eaTs1jAI6turmSJLjkrA0S3":("Manchester City alternativa Enzo estándar",CAM),
 "1dQRFdKKKLIQc5AuCiJ5mmbLUdeLyUr5X":("Independiente alternativa estándar",CAM),
 "13Hk-AE4jc0TjA_nstaHUUHlqULYBztK5":("River retro estándar",CAM),
 "1JvPJFy8o26NnHH9j25bpQE_OLwCq5fsY":("Short Boca",SHO),
 "1bgn4gyVTxfO3ieiLSxDvIZsDaivO85zd":("Short River",SHO),
 "1WwpFKb_T6RbaOXgTJ7O1mHiG_E_irkeC":("Short Real Madrid tiras negras",SHO),
}
# carpeta -> fila de la planilla (club, modelo, tipo, calidad)
M={
 "River titular estandar":        ("River Plate","Titular","Camiseta","Estándar"),
 "Boca Juniors titular estandar": ("Boca Juniors","Titular","Camiseta","Estándar"),
 "Boca suplente estandar":        ("Boca Juniors","Suplente","Camiseta","Estándar"),
 "Racing titular estandar":       ("Racing","Titular","Camiseta","Estándar"),
 "Manchester City Enzo estandar": ("Manchester City","Titular (Enzo)","Camiseta","Estándar"),
 "Boca Juniors titular":          ("Boca Juniors","Titular","Camiseta","Premium"),
 "Juventus titular":              ("Juventus","Titular","Camiseta","Premium"),
 "Liverpool suplente":            ("Liverpool","Suplente","Camiseta","Premium"),
 "Barcelona titular":             ("Barcelona","Titular","Camiseta","Premium"),
 "Real Madrid titular":           ("Real Madrid","Titular","Camiseta","Premium"),
 "Arsenal titular":               ("Arsenal","Titular","Camiseta","Premium"),
 "United Retro blanca":           ("Manchester United","Retro blanca","Camiseta","Retro"),
 "United retro rojo":             ("Manchester United","Retro roja","Camiseta","Retro"),
 "United titular":                ("Manchester United","Titular","Camiseta","Premium"),
 "Atletico Madrid titular":       ("Atlético Madrid","Titular","Camiseta","Premium"),
 "PSG suplente":                  ("PSG","Suplente","Camiseta","Premium"),
 "Espana titular":                ("España","Titular","Camiseta","Premium"),
 "Inter suplente":                ("Inter","Suplente","Camiseta","Premium"),
 "Inter titular":                 ("Inter","Titular","Camiseta","Premium"),
 "Milan titular":                 ("Milan","Titular","Camiseta","Premium"),
 "Portugal titular":              ("Portugal","Titular","Camiseta","Premium"),
 "Chelsea titular":               ("Chelsea","Titular","Camiseta","Premium"),
 "Brasil titular":                ("Brasil","Titular","Camiseta","Premium"),
 "Roma titular":                  ("Roma","Titular","Camiseta","Premium"),
 # shorts (todos Premium)
 "Portugal":      ("Portugal","Titular","Short","Premium"),
 "United blanco": ("Manchester United","Titular blanco","Short","Premium"),
 "PSG":           ("PSG","Titular","Short","Premium"),
 "Totenham":      ("Tottenham","Titular","Short","Premium"),
 "Espana 19":     ("España","Titular","Short","Premium"),
 "Real Madrid":   ("Real Madrid","Titular","Short","Premium"),
 "Chelsea suplente estandar":      ("Chelsea","Suplente","Camiseta","Est\u00e1ndar"),
 "River suplente estandar":        ("River Plate","Suplente","Camiseta","Est\u00e1ndar"),
 "Barcelona titular Yamal estandar":("Barcelona","Titular (Yamal)","Camiseta","Est\u00e1ndar"),
 "Real Madrid suplente Valverde estandar":("Real Madrid","Suplente","Camiseta","Est\u00e1ndar"),
 "Portugal Ronaldo estandar":      ("Portugal","Titular (Ronaldo)","Camiseta","Est\u00e1ndar"),
 "Bayern titular": ("Bayern Munich","Titular","Camiseta","Premium"),
 "River titular 26-27": ("River Plate","Titular 26/27","Camiseta","Premium"),
 "Manchester City titular 26-27": ("Manchester City","Titular 26/27","Camiseta","Premium"),
 "Arsenal alternativa": ("Arsenal","Alternativa","Camiseta","Premium"),
 "Argentina retro 2006": ("Argentina","Retro 2006","Camiseta","Retro"),
 "Real Madrid retro 2006 blanca": ("Real Madrid","Retro 2006 blanca","Camiseta","Retro"),
 "Boca retro Quilmes": ("Boca Juniors","Retro 2000/01 Quilmes","Camiseta","Retro"),
 "Boca retro Pepsi": ("Boca Juniors","Retro 2004/05 Pepsi","Camiseta","Retro"),
 "River tricolor 26-27": ("River Plate","Tricolor 26/27","Camiseta","Premium"),
 "Boca alternativa 26-27": ("Boca Juniors","Alternativa 26/27","Camiseta","Premium"),
 "Boca 120 aniversario": ("Boca Juniors","120 Aniversario","Camiseta","Premium"),
 "Milan retro Kaká": ("Milan","Retro 2007 (Kaká)","Camiseta","Retro"),
 "Liverpool retro Gerrard": ("Liverpool","Retro 2007 (Gerrard)","Camiseta","Retro"),
 "United retro Tevez": ("Manchester United","Retro 2008 (Tevez)","Camiseta","Retro"),
 "Noruega titular Haaland estándar": ("Noruega","Titular 2026","Camiseta","Estándar"),
 "Real Madrid alternativa verde estándar": ("Real Madrid","Alternativa 26/27 verde","Camiseta","Estándar"),
 "Manchester City alternativa Enzo estándar": ("Manchester City","Alternativa 26/27","Camiseta","Estándar"),
 "Independiente alternativa estándar": ("Independiente","Alternativa 27","Camiseta","Estándar"),
 "River retro estándar": ("River Plate","Retro","Camiseta","Estándar"),
 "Short Boca": ("Boca Juniors","Titular","Short","Premium"),
 "Short River": ("River Plate","Titular","Short","Premium"),
 "Short Real Madrid tiras negras": ("Real Madrid","Titular tiras negras","Short","Premium"),
 # pendientes de confirmar: Chelsea suplente estandar, Barcelona titular Yamal estandar,
 # Real Madrid suplente Valverde estandar, River suplente estandar, Portugal Ronaldo estandar
}
def slug(c,m,t,q):
    s=unicodedata.normalize("NFD",(c+"-"+m+"-"+t+"-"+q).lower())
    s="".join(x for x in s if unicodedata.category(x)!="Mn")
    return re.sub(r"[^a-z0-9]+","-",s).strip("-")

por=collections.defaultdict(list)
for f in files: por[f["parentId"]].append(f)
out={}; pend=[]
for fid,(nom,sec) in F.items():
    fs=sorted(por.get(fid,[]),key=lambda f:f["title"])
    # si ya hay fotos propias en la carpeta, las .webp del proveedor no se usan
    propias=[f for f in fs if not f["title"].lower().endswith(".webp")]
    fs=propias or fs
    if not fs: pend.append((nom,"sin fotos")); continue
    if nom not in M: pend.append((nom,"%d fotos, falta confirmar"%len(fs))); continue
    out[slug(*M[nom])]=[f["id"] for f in fs]
io.open("fotos.json","w",encoding="utf-8").write(json.dumps(out,indent=0,sort_keys=True))
print("\nproductos con fotos:",len(out))
for k in sorted(out): print("   %-50s %2d"%(k,len(out[k])))
print("\npendientes:")
for n,m in pend: print("   %-42s %s"%(n,m))
