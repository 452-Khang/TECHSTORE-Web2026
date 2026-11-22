import { formatSpecification, specificationLabel } from './productDetailUtils.js';

export default function ProductSpecifications({ specifications }) {
  const entries = Object.entries(specifications ?? {})
    .map(([name, value]) => [name.trim(), formatSpecification(value)])
    .filter(([name, value]) => name !== '' && value !== '');

  if (entries.length === 0) return null;

  return (
    <section className="detail-section" aria-labelledby="detail-specs-title">
      <h2 id="detail-specs-title">Thông số kỹ thuật</h2>
      <div className="detail-table-wrap">
        <table className="detail-specs">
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
