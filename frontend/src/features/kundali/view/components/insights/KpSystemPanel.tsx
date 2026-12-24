import { ApiNotice, CachedBadge, LoadingBlock } from '../../../../../components/vedic/ApiNotice';
import { humanize } from '../../../../../components/vedic/format';
import { useApiResource } from '../../../../../components/vedic/useApiResource';
import { getKpChartApi } from '../../../../../services/vedicApiService';
import { Reveal } from '../../../../../components/motion/Reveal';

const fmtDeg = (d: number) => {
  const deg = Math.floor(d);
  const min = Math.floor((d - deg) * 60);
  return `${deg}°${String(min).padStart(2, '0')}′`;
};

const th = 'py-2 px-2.5';
const td = 'py-2 px-2.5';

export function KpSystemPanel({ kundaliId }: { kundaliId: string }) {
  const { data, error, loading } = useApiResource(`kp-${kundaliId}`, () => getKpChartApi(kundaliId));

  if (loading && !data) return <LoadingBlock label="Calculating KP cusps and sub-lords…" />;
  if (error) return <ApiNotice error={error} />;
  if (!data) return null;
  const kp = data.data;
  const cusps = kp.cuspal_sub_lord_table ?? kp.cusps.map((c, i) => ({ ...c, house: i + 1, cusp_degree: c.absolute_degree }));
  const houseSigs = new Map((kp.house_significators ?? []).map((h) => [h.house, h.significators]));

  return (
    <div className="space-y-space-lg">
      <p className="font-body-sm text-body-sm text-text-muted">
        Krishnamurti Paddhati uses the KP ayanamsa and Placidus house cusps, so degrees differ slightly from the
        main chart. <CachedBadge cached={data.cached} />
      </p>

      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <caption className="text-left font-title-lg text-title-lg text-on-surface pb-3">Cuspal sub-lords &amp; house significators</caption>
          <thead>
            <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
              <th scope="col" className={th}>Cusp</th>
              <th scope="col" className={th}>Sign</th>
              <th scope="col" className={th}>Degree</th>
              <th scope="col" className={th}>Sign lord</th>
              <th scope="col" className={th}>Star lord</th>
              <th scope="col" className={th}>Sub lord</th>
              <th scope="col" className={th}>Significators</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
            {cusps.map((c) => (
              <tr key={c.house}>
                <th scope="row" className={`${td} font-semibold`}>{c.house}</th>
                <td className={td}>{c.sign}</td>
                <td className={`${td} font-mono`}>{fmtDeg(c.cusp_degree % 30)}</td>
                <td className={td}>{c.sign_lord}</td>
                <td className={td}>{c.star_lord}</td>
                <td className={`${td} font-semibold text-primary`}>{c.sub_lord}</td>
                <td className={td}>{(houseSigs.get(c.house) ?? []).join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        <div className="lg:col-span-8 bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <caption className="text-left font-title-lg text-title-lg text-on-surface pb-3">Planets: star &amp; sub lords</caption>
            <thead>
              <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
                <th scope="col" className={th}>Planet</th>
                <th scope="col" className={th}>Sign &amp; degree</th>
                <th scope="col" className={th}>House</th>
                <th scope="col" className={th}>Star lord</th>
                <th scope="col" className={th}>Sub lord</th>
                <th scope="col" className={th}>Signifies houses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
              {kp.planets.map((p) => {
                const sig = kp.planet_significators?.find((s) => s.planet === p.name);
                return (
                  <tr key={p.name}>
                    <th scope="row" className={`${td} font-semibold`}>
                      {p.name} {p.is_retrograde ? '(R)' : ''}
                    </th>
                    <td className={td}>
                      {p.sign} <span className="font-mono">{fmtDeg(p.degree_in_sign)}</span>
                    </td>
                    <td className={td}>{p.house}</td>
                    <td className={td}>{p.star_lord}</td>
                    <td className={`${td} font-semibold text-primary`}>{p.sub_lord}</td>
                    <td className={td}>{sig?.significator_houses.join(', ')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {kp.ruling_planets && (
          <div className="lg:col-span-4 bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-3">
            <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">Ruling planets</Reveal>
            <p className="font-label-sm text-label-sm text-text-muted">
              For the moment the chart was calculated ({kp.ruling_planets.moment?.slice(0, 16).replace('T', ' ')}).
            </p>
            <ul className="space-y-1.5">
              {(kp.ruling_planets.components ?? []).map((c) => (
                <li key={c.role} className="flex justify-between gap-2 p-2 rounded bg-surface-container-low font-body-sm text-body-sm">
                  <span className="text-text-muted">{humanize(c.role)}</span>
                  <span className="font-semibold">{c.planet}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
