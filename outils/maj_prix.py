# Met à jour prix.json (prix de l'essence lus par l'appli) à partir des prix AAA du jour.
# Usage : python3 outils/maj_prix.py prix_aaa.json   (depuis la racine du dépôt)
# prix_aaa.json : {"date":"AAAA-MM-JJ","taux":1.41,"prix":{"Alabama":[ordinaire,...],...}}, en $ US par gallon.
# Refuse d'écrire si une valeur manque ou paraît fausse. Les prix QC, ON et par station ne changent pas.
import json,sys,datetime
C=dict(zip("Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming".split("|"),
"AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split()))
def non(m): sys.exit("REFUSÉ : "+m)
n=json.load(open(sys.argv[1]));a=json.load(open("prix.json"))
d=datetime.date.fromisoformat(n["date"])
if n["date"]<a["date"]: non(f"date {n['date']} plus vieille que {a['date']}")
if d>datetime.date.today()+datetime.timedelta(days=1): non("date dans le futur")
t=n.get("taux")
if t is None: t=a["taux"];print("Taux absent : ancien taux gardé",t)
if not 1.1<=float(t)<=1.8: non(f"taux {t}")
us={}
for nom,c in C.items():
    if nom not in n["prix"]: non("État manquant : "+nom)
    p=float(n["prix"][nom][0])
    if not 1.5<=p<=9: non(f"{nom} : {p}")
    v=a["us"].get(c)
    if v and abs(p/v-1)>.4 and (d-datetime.date.fromisoformat(a["date"])).days<30: non(f"{nom} passe de {v} à {p}")
    us[c]=round(p,4)
a.update(date=n["date"],taux=round(float(t),4),us=us)
json.dump(a,open("prix.json","w"),ensure_ascii=False,indent=1);print("prix.json à jour :",a["date"],a["taux"],len(us),"États")
