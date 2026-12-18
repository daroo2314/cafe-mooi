"""2026-12-18 장이사님 교정·다듬기 완료본(슬랙 #mooi-팀 20:00 스레드) 29종을 content/menu.json 에 반영한다(드립 4종은 그대로)."""
import json
P = "D:/기타/my/mooi/cafe-mooi/content/menu.json"
m = json.load(open(P, encoding="utf-8"))
T = {  # id: (name, description, thumbnail)
"sandwich-01": ("잠봉뵈르 바게트", "바삭한 바게트에 고소한 버터와 무화과잼을 바르고, 촉촉한 잠봉을 겹겹이 올렸습니다. 담백함과 은은한 단맛이 어우러진 클래식 파리지앵 샌드위치입니다.", "sandwich/jambon-beurre.jpg"),
"sandwich-02": ("길거리아 바게트", "돼지고기와 토마토, 양파, 완두콩을 뭉근하게 끓여 만든 칠리 콘 카르네를 바삭한 바게트 속에 가득 채웠습니다. 매콤하고 진한 풍미가 든든하게 배를 채워 주는 한 끼입니다.", "sandwich/chili-baguette.jpg"),
"sandwich-03": ("프렌치 토스트", "두툼한 브리오슈를 달걀과 우유에 푹 적셔 버터에 노릇하게 구웠습니다. 메이플 시럽과 생크림, 블루베리를 곁들여 즐기는 브런치 대표 메뉴입니다.", "sandwich/french-toast.jpg"),
"sandwich-04": ("당근라페 바게트", "달콤하게 버무린 당근라페와 크림 치즈를 바게트에 듬뿍 바르고, 호두와 루꼴라로 마무리했습니다. 부드럽고 고소하면서도 산뜻한 맛이 살아 있습니다.", "sandwich/carrot-rapee-baguette.jpg"),
"sandwich-05": ("치킨 바게트", "데리야키 소스로 윤기 나게 구운 닭가슴살을 신선한 채소, 체다 치즈와 함께 바게트에 담았습니다. 달콤짭짤한 치킨과 아삭한 식감이 잘 어울립니다.", "sandwich/chicken-baguette.jpg"),
"sandwich-06": ("크로크 무슈", "식빵 사이에 햄과 치즈를 넣고 베샤멜 소스를 얹어 오븐에 구웠습니다. 겉은 바삭하고 속은 크리미한 프랑스식 구운 샌드위치입니다.", "sandwich/croque-monsieur.jpg"),
"sandwich-07": ("크로크 마담", "크로크 무슈 위에 반숙 계란 프라이를 올렸습니다. 노른자를 터뜨려 먹으면 더욱 풍부하고 부드러운 맛을 즐길 수 있습니다.", "sandwich/croque-madame.jpg"),
"salad-01": ("쿠스쿠스 새우 샐러드", "톡톡 터지는 쿠스쿠스에 탱글한 새우와 아삭한 채소를 더하고, 레몬 드레싱으로 버무렸습니다. 가볍지만 포만감 있는 샐러드입니다.", "salad/couscous-shrimp.jpg"),
"salad-02": ("세비체 연어", "신선한 연어를 라임과 적양파로 새콤하게 버무린 페루식 요리입니다. 아보카도의 고소함이 더해져 상큼하면서도 부드럽습니다.", "salad/ceviche-salmon.jpg"),
"salad-03": ("세비체 새우", "탱글한 새우를 오렌지, 색색의 채소, 올리브와 함께 새콤달콤한 드레싱에 버무렸습니다. 입맛을 깨우는 산뜻한 샐러드입니다.", "salad/ceviche-shrimp.jpg"),
"salad-04": ("문어 샐러드", "부드럽게 삶은 문어를 방울토마토, 올리브와 함께 올리브유와 레몬으로 가볍게 버무렸습니다. 케이퍼와 파프리카 향이 어우러진 지중해식 샐러드입니다.", "salad/octopus-salad.jpg"),
"salad-05": ("알배추 웨지 샐러드", "달고 아삭한 알배추를 웨지 모양으로 썰어 그릭 요거트 드레싱을 끼얹고, 바삭한 베이컨과 빵가루를 올렸습니다. 시원하고 고소한 한 접시입니다.", "salad/cabbage-wedge.jpg"),
"salad-06": ("브라타 샐러드", "크리미한 브라타 치즈를 방울토마토와 루꼴라 위에 올리고, 발사믹과 꿀을 둘렀습니다. 구운 바게트와 함께 즐기는 신선한 샐러드입니다.", "salad/burrata.jpg"),
"salad-07": ("비트 샐러드", "달큰한 비트와 크림 치즈, 오렌지, 호두를 어린잎 위에 담고 발사믹 드레싱을 곁들였습니다. 빛깔이 곱고 상큼하면서 고소한 샐러드입니다.", "salad/beet-salad.jpg"),
"main-01": ("들기름 파스타", "향긋한 들기름과 마늘, 양송이를 볶아 간장으로 간을 맞춘 한국식 파스타입니다. 파마산 치즈와 김가루로 고소함을 더했습니다.", "main/perilla-oil-pasta.jpg"),
"main-02": ("골뱅이 크림 파스타", "쫄깃한 골뱅이를 마늘과 화이트 와인으로 볶아 부드러운 크림 소스에 버무렸습니다. 청양고추가 느끼함을 잡아 줍니다.", "main/golbaengi-cream-pasta.jpg"),
"main-03": ("토마토 해물 파스타", "새우, 오징어 등 해물과 토마토 소스를 함께 오븐에 구워 풍미를 끌어올렸습니다. 모차렐라 치즈가 녹아 진하고 든든한 한 그릇입니다.", "main/seafood-tomato-pasta.jpg"),
"main-04": ("가지 라자냐", "부드러운 가지와 진한 라구 소스, 베샤멜 소스를 겹겹이 쌓아 치즈를 얹어 구웠습니다. 깊고 따뜻한 맛의 오븐 요리입니다.", "main/eggplant-lasagna.jpg"),
"main-05": ("꿀 은대구", "수비드로 부드럽게 익힌 은대구에 아이올리 소스를 올려 토치로 그을리고, 꿀을 둘렀습니다. 달콤하고 고소한 풍미가 일품입니다.", "main/honey-black-cod.jpg"),
"main-06": ("에그 베네딕트", "구운 잉글리시 머핀 위에 잠봉과 바삭한 베이컨, 치미추리 소스, 수란을 올렸습니다. 홀란다이즈 소스를 곁들인 브런치 대표 메뉴입니다.", "main/eggs-benedict.jpg"),
"main-07": ("오믈렛", "버터로 부드럽게 말아 낸 오믈렛에 양송이와 양파, 체다 치즈를 채웠습니다. 신선한 샐러드와 함께 가볍게 즐길 수 있습니다.", "main/omelette.jpg"),
"main-08": ("봉골레 파스타", "탱글한 바지락을 마늘과 화이트 와인에 볶아 만든 담백한 오일 파스타입니다. 바다 향이 가득한 깔끔한 맛입니다.", "main/vongole-pasta.jpg"),
"main-09": ("연어 누들 그라탕", "부드러운 연어와 브로콜리, 양송이를 크림 소스에 버무려 치즈를 얹어 구웠습니다. 겉은 노릇하고 속은 고소하면서 촉촉합니다.", "main/salmon-noodle-gratin.jpg"),
"main-10": ("부챗살 스테이크", "수비드로 부드럽게 익힌 부챗살을 올리브유와 직접 만든 페퍼 시즈닝으로 맛을 냈습니다. 구운 가지, 감자튀김, 줄기콩과 함께 즐기는 든든한 스테이크입니다.", "main/flank-steak.jpg"),
"soup-01": ("양파 수프", "양파를 오래 볶아 낸 깊은 단맛의 수프에 바게트와 치즈를 얹어 구웠습니다. 따뜻하게 속을 채워 주는 프랑스식 수프입니다.", "soup/onion-soup.jpg"),
"soup-02": ("브로콜리 수프", "신선한 브로콜리를 갈아 크림과 함께 부드럽게 끓였습니다. 고소하면서 건강한 맛의 수프입니다.", "soup/broccoli-soup.jpg"),
"soup-03": ("머쉬룸 수프", "향이 진한 양송이를 볶아 크림과 함께 곱게 갈았습니다. 부드럽고 고소한 버섯 풍미가 가득합니다.", "soup/mushroom-soup.jpg"),
"soup-04": ("토마토 수프", "잘 익은 토마토를 마늘, 양파와 함께 끓이고 생크림으로 마무리했습니다. 새콤달콤하고 부드러운 맛입니다.", "soup/tomato-soup.jpg"),
"soup-05": ("클램 차우더", "바지락과 감자, 베이컨을 넣어 걸쭉하게 끓인 크림 수프입니다. 진한 바다 풍미와 포근한 식감이 어우러집니다.", "soup/clam-chowder.jpg"),
}
by = {i["id"]: i for i in m["items"]}
for k, (n, d, t) in T.items():
    if k in by:
        by[k].update(name=n, description=d, thumbnail="menu/" + t)
    else:
        m["items"].append({"id": k, "categoryId": "main-dish", "name": n, "description": d, "price": None, "imageId": None, "thumbnail": "menu/" + t, "confirmed": True})
order = {c["id"]: c["order"] for c in m["categories"]}
m["items"].sort(key=lambda i: (order[i["categoryId"]], i["id"]))
json.dump(m, open(P, "w", encoding="utf-8"), ensure_ascii=False, indent=2); open(P, "a").write("\n")
print(len(m["items"]), sum(1 for i in m["items"] if i["id"] in T))
