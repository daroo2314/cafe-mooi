import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { Pending } from "@/components/Fact";
import { getMenu } from "@/lib/content";

export const metadata: Metadata = { title: "메뉴 안내" };

export default function MenuPage() {
  const menu = getMenu();
  const items = menu.items.filter((i) => i.confirmed && i.name);
  return (
    <>
      <PageHead eyebrow="Menu" title="메뉴 안내">
        <p className="lead">메뉴와 가격은 확정되는 대로 이곳에 안내합니다.</p>
      </PageHead>

      {menu.notes.some((n) => n.confirmed) && (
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
              <h2 className="display">메뉴 준비 중</h2>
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
        <section className="section band-white">
          <div className="wrap center">
            {menu.categories.sort((a, b) => a.order - b.order).map((c) => (
              <div key={c.id} className="menu-cat">
                <h2 className="display">{c.name}</h2>
                <ul className="menu-lines">
                  {items.filter((i) => i.categoryId === c.id).map((i) => (
                    <li key={i.id}>
                      <span className="menu-name">{i.name}{i.description && <small className="muted">{i.description}</small>}</span>
                      <span className="price">{i.price === null ? <Pending /> : `${i.price.toLocaleString("ko-KR")}원`}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
