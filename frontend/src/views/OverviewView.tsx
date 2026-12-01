import { AttemptDots } from "../components/AttemptDots";
import { EmptyState } from "../components/EmptyState";
import { EventComposer } from "../components/EventComposer";
import { StatusBadge } from "../components/StatusBadge";
import type { Snapshot } from "../types";

export function OverviewView({
  apiKey,
  data,
  onChanged,
  onOpenDeliveries,
}: {
  apiKey: string;
  data: Snapshot;
  onChanged: (message: string) => void;
  onOpenDeliveries: () => void;
}) {
  const byStatus = data.summary.byStatus;
  const delivered = byStatus.DELIVERED ?? 0;
  const inFlight =
    (byStatus.PENDING ?? 0) +
    (byStatus.PROCESSING ?? 0) +
    (byStatus.RETRY_PENDING ?? 0);
  const retrying = byStatus.RETRY_PENDING ?? 0;
  const dead = byStatus.DEAD ?? 0;
  const activeEndpoints = data.endpoints.filter((item) => item.active);
  const pausedEndpoints = data.endpoints.length - activeEndpoints.length;
  const failingEndpoints = activeEndpoints.filter(
    (item) => item.consecutiveDeadDeliveries > 0,
  ).length;
  const activeRoutes = data.subscriptions.filter((item) => item.active).length;

  return (
    <div className="view-stack">
      <header className="page-heading">
        <div>
          <h1>
            Every callback, <em>accounted for.</em>
          </h1>
          <p>
            Ingest once, sign every request, retry failures with backoff, and
            keep the full attempt trail.
          </p>
        </div>
      </header>

      <div className="overview-top">
        <section className="health-card" aria-labelledby="health-heading">
          <div className="health-head">
            <h2 id="health-heading">Success rate</h2>
            <span className="mono">{count(delivered + dead)} finished</span>
          </div>
          <p className="health-rate">
            {data.summary.successRate.toFixed(1)}
            <span>%</span>
          </p>
          <div className="health-bar" aria-hidden="true">
            <span className="mint" style={{ flexGrow: delivered }} />
            <span className="amber" style={{ flexGrow: inFlight }} />
            <span className="coral" style={{ flexGrow: dead }} />
          </div>
          <ul className="health-legend">
            <li>
              <i className="mint" />
              Delivered <span className="mono">{count(delivered)}</span>
            </li>
            <li>
              <i className="amber" />
              In flight <span className="mono">{count(inFlight)}</span>
            </li>
            <li>
              <i className="coral" />
              Dead <span className="mono">{count(dead)}</span>
            </li>
          </ul>
        </section>

        <dl className="totals surface">
          <div>
            <dt>Deliveries</dt>
            <dd>{count(data.summary.total)}</dd>
            <small>one per event and matching route</small>
          </div>
          <div>
            <dt>Retrying</dt>
            <dd>{count(retrying)}</dd>
            <small>exponential backoff between attempts</small>
          </div>
          <div>
            <dt>Endpoints</dt>
            <dd>{activeEndpoints.length}</dd>
            <small className={failingEndpoints > 0 ? "warn" : undefined}>
              {failingEndpoints > 0
                ? `${failingEndpoints} with dead deliveries in a row`
                : `${activeRoutes} active routes${pausedEndpoints > 0 ? ` · ${pausedEndpoints} paused` : ""}`}
            </small>
          </div>
        </dl>
      </div>

      <div className="overview-grid">
        <section className="surface" aria-labelledby="recent-heading">
          <div className="panel-title">
            <h2 id="recent-heading">Recent deliveries</h2>
            <button
              className="text-button"
              onClick={onOpenDeliveries}
              type="button"
            >
              View all deliveries
            </button>
          </div>
          {data.deliveries.length === 0 ? (
            <EmptyState message="No deliveries yet. Send the first event." />
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Endpoint</th>
                    <th>Attempts</th>
                    <th>Status</th>
                    <th className="align-right">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {data.deliveries.slice(0, 8).map((delivery) => (
                    <tr key={delivery.id}>
                      <td className="mono">{delivery.eventType}</td>
                      <td>{delivery.endpointName}</td>
                      <td>
                        <AttemptDots delivery={delivery} />
                      </td>
                      <td>
                        <StatusBadge status={delivery.status} />
                      </td>
                      <td className="mono muted align-right">
                        {shortTime(delivery.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section className="surface composer-panel">
          <EventComposer apiKey={apiKey} compact onSent={onChanged} />
        </section>
      </div>
    </div>
  );
}

function count(value: number) {
  return value.toLocaleString();
}

function shortTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}
