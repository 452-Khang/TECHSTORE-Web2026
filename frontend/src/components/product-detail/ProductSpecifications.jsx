import { formatSpecification, specificationLabel } from './productDetailUtils.js';

export default function ProductSpecifications({ specifications }) {
  const entries = Object.entries(specifications ?? {})
    .map(([name, value]) => [name.trim(), formatSpecification(value)])
    .filter(([name, value]) => name !== '' && value !== '');

  if (entries.length === 0) return null;

  return (
    <section className={`
detail-section
  component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[padding:clamp(18px,_2.5vw,_28px)] component:[.product-detail-page_&]:[border-radius:12px]
  component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:[.product-detail-page_&_h2]:relative component:[.product-detail-page_&_h2]:pl-[16px] component:[.product-detail-page_&_h2]:text-[length:clamp(19px,_2vw,_23px)]
  component:[.product-detail-page_&_h2]:text-[color:var(--pd-ink)] component:[.product-detail-page_&_h2]:[line-height:1.4]
  component:[.product-detail-page_&_h2]:[font-weight:700] component:[.product-detail-page_&_h2]:[--tw-tracking:-.4px] component:[.product-detail-page_&_h2]:tracking-[-.4px]
  component:[.product-detail-page_&_h2]:[margin:0_0_20px_0] component:[.product-detail-page_&_h2::before]:absolute component:[.product-detail-page_&_h2::before]:top-[3px]
  component:[.product-detail-page_&_h2::before]:bottom-[3px] component:[.product-detail-page_&_h2::before]:left-0 component:[.product-detail-page_&_h2::before]:w-[4px]
  component:[.product-detail-page_&_h2::before]:[content:''] component:[.product-detail-page_&_h2::before]:[border-radius:4px]
  component:[.product-detail-page_&_h2::before]:[background:var(--pd-yellow)] component:max-479:[.product-detail-page_&]:[padding:18px_14px_18px_14px]
  component:max-479:[.product-detail-page_&]:[border-radius:12px]
`} aria-labelledby="detail-specs-title">
      <h2 id="detail-specs-title">Thông số kỹ thuật</h2>
      <div className={`
detail-table-wrap
  component:[.product-detail-page_&]:[overflow-x:auto] component:[.product-detail-page_&]:[scrollbar-width:thin] component:[.product-detail-page_&]:[border-radius:12px]
  component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)]
`}>
        <table className={`
detail-specs
  component:[.product-detail-page_&]:w-full component:[.product-detail-page_&]:[border-collapse:separate] component:[.product-detail-page_&]:[border-spacing:0]
  component:[.product-detail-page_&]:text-[length:14px] component:[.product-detail-page_&]:[line-height:1.6] component:[.product-detail-page_&_th]:text-left
  component:[.product-detail-page_&_th]:align-top component:[.product-detail-page_&_th]:[overflow-wrap:anywhere]
  component:[.product-detail-page_&_th]:[border-bottom-width:1px] component:[.product-detail-page_&_th]:[border-bottom-style:solid]
  component:[.product-detail-page_&_th]:[border-bottom-color:var(--pd-border)] component:[.product-detail-page_&_th]:[padding:12px_14px_12px_14px]
  component:[.product-detail-page_&_td]:text-left component:[.product-detail-page_&_td]:align-top component:[.product-detail-page_&_td]:[overflow-wrap:anywhere]
  component:[.product-detail-page_&_td]:[border-bottom-width:1px] component:[.product-detail-page_&_td]:[border-bottom-style:solid]
  component:[.product-detail-page_&_td]:[border-bottom-color:var(--pd-border)] component:[.product-detail-page_&_td]:[padding:12px_14px_12px_14px]
  component:[.product-detail-page_&_thead_th]:text-[length:12px] component:[.product-detail-page_&_thead_th]:text-[color:var(--pd-muted)]
  component:[.product-detail-page_&_thead_th]:[font-weight:700] component:[.product-detail-page_&_thead_th]:[background:var(--pd-surface)]
  component:[.product-detail-page_&_tbody_th]:w-[40%] component:[.product-detail-page_&_tbody_th]:[font-weight:500]
  component:[.product-detail-page_&_tbody_th]:text-[color:var(--pd-muted)] component:[.product-detail-page_&_tbody_tr:nth-child(even)]:[background:var(--pd-zebra)]
  component:[.product-detail-page_&_tbody_tr:last-child_>_*]:[border-bottom-width:0] component:[.product-detail-page_&_tbody_tr:last-child_>_*]:[border-bottom-style:none]
  component:[.product-detail-page_&_tbody_tr:last-child_>_*]:[border-bottom-color:currentColor]
  component:can-hover:[.product-detail-page_&_tbody_tr:hover]:[background:var(--pd-surface)] component:max-479:[.product-detail-page_&_th]:text-[length:13px]
  component:max-479:[.product-detail-page_&_th]:[padding:10px] component:max-479:[.product-detail-page_&_td]:text-[length:13px]
  component:max-479:[.product-detail-page_&_td]:[padding:10px]
`}>
          <thead>
            <tr><th scope="col">Thông số</th><th scope="col">Giá trị</th></tr>
          </thead>
          <tbody>
            {entries.map(([name, value]) => (
              <tr key={name}>
                <th scope="row">{specificationLabel(name)}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
