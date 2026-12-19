import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { Pending } from "@/components/Fact";
import { getMenu } from "@/lib/content";
import { MenuBrowser } from "@/components/menu/MenuBrowser";

export const metadata: Metadata = { title: "메뉴 안내" };

export default function MenuPage() {
  const menu = getMenu();
  const items = menu.items.filter((i) => i.confirmed && i.name);
  return (
    <div className={items.length ? "menu-page" : undefined}>
      <PageHead eyebrow="Menu" title="메뉴 안내">
        <p className="lead">{items.length === 0 ? "메뉴는 이곳에서 안내합니다." : `드립 커피와 브런치, 샌드위치·단체 도시락, 디저트까지 ${items.length}가지 메뉴를 담았습니다.`}</p>
      </PageHead>

      {items.length === 0 && menu.notes.some((n) => n.confirmed) && (
        <section className="section band-white">
          <div className="wrap center narrow stack">
            {menu.notes.filter((n) => n.confirmed).map((n) => (
              <div className="notice" key={n.id}><p>{n.text}</p></div>
            ))}
          </div>
        </section>
      )}

      {items.length === 0 ? (
        <>
          <section className="section band-white">
            <div className="wrap center">
              <p className="eyebrow">Drip Coffee &amp; Brunch</p>
              <h2 className="display">메뉴 안내</h2>
              <div className="duo">
                <div className="duo-item">
                  <Photo id="drip" frame="circle" shape="muffin" />
                  <h3>Drip Coffee</h3>
                  <ul className="menu-lines">
                    <li><span>메뉴명</span><Pending /></li>
                    <li><span>가격</span><Pending /></li>
                  </ul>
                </div>
                <div className="duo-item duo-offset">
                  <Photo id="brunch" frame="blob" shape="wedge" />
                  <h3>Brunch</h3>
                  <ul className="menu-lines">
                    <li><span>메뉴명</span><Pending /></li>
                    <li><span>가격</span><Pending /></li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
          <div className="wrap wide-cut">
            <Photo id="lunchbox" frame="wide" shape="batard" />
          </div>
        </>
      ) : (
        <>
          <section className="section band-white menu-section">
            <div className="wrap">
              <MenuBrowser categories={menu.categories} items={items} />
              {menu.notes.filter((n) => n.confirmed).map((n) => (
                <p className="menu-note muted" key={n.id}>{n.text}</p>
              ))}
            </div>
          </section>
          <div className="wrap wide-cut">
            <Photo id="lunchbox" frame="wide" shape="batard" />
          </div>
        </>
      )}
    </div>
  );
}
