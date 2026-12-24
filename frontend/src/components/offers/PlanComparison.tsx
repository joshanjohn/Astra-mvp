import { PLAN_COMPARISON, PLANS, rupees } from '../../data/offers';
import { MaterialIcon } from '../ui/MaterialIcon';

function Cell({ value }: { value: boolean | string }) {
  if (value === true)
    return (
      <>
        <MaterialIcon name="check_circle" className="text-[20px] text-primary" />
        <span className="visually-hidden">Included</span>
      </>
    );
  if (value === false)
    return (
      <>
        <span aria-hidden="true" className="text-text-muted">–</span>
        <span className="visually-hidden">Not included</span>
      </>
    );
  return <span className="font-label-md text-label-md text-on-surface">{value}</span>;
}

export function PlanComparison() {
  return (
    <div className="relative overflow-x-auto no-scrollbar -mx-gutter-mobile px-gutter-mobile md:mx-0 md:px-0">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <caption className="visually-hidden">What each plan includes</caption>
        <thead>
          <tr className="border-b border-outline-variant">
            <th scope="col" className="py-3 pr-4 font-label-lg text-label-lg text-text-muted font-normal">
              Feature
            </th>
            {PLANS.map((p) => (
              <th key={p.id} scope="col" className="py-3 px-3 text-center">
                <span className="block font-title-lg text-[18px] text-on-surface">{p.name}</span>
                <span className="block font-body-sm text-body-sm text-text-muted">{p.price ? `${rupees(p.price)}/yr` : 'Free'}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PLAN_COMPARISON.map((row) => (
            <tr key={row.feature} className="border-b border-border-sand">
              <th scope="row" className="py-3 pr-4 font-body-md text-body-md text-on-surface font-normal">
                {row.feature}
              </th>
              <td className="py-3 px-3 text-center">
                <Cell value={row.free} />
              </td>
              <td className="py-3 px-3 text-center">
                <Cell value={row.personal} />
              </td>
              <td className="py-3 px-3 text-center bg-primary-fixed/20">
                <Cell value={row.complete} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
