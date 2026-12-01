import { RefreshCw } from "lucide-react";
import { FormEvent, useState } from "react";

export function Topbar({
  apiKey,
  busy,
  connected,
  onConnect,
  onRefresh,
}: {
  apiKey: string;
  busy: boolean;
  connected: boolean;
  onConnect: (key: string) => void;
  onRefresh: () => void;
}) {
  const [draft, setDraft] = useState(apiKey);

  function submit(event: FormEvent) {
    event.preventDefault();
    onConnect(draft.trim());
  }

  return (
    <header className="topbar">
      <p className="connection-state" role="status">
        <span className={connected ? "pulse-dot online" : "pulse-dot"} />
        <strong>{connected ? "API connected" : "Not connected"}</strong>
        <span>
          {connected
            ? "· refreshes every 4 seconds"
            : "· paste the demo key from the README"}
        </span>
      </p>
      <form className="key-form" onSubmit={submit}>
        <label htmlFor="api-key">API key</label>
        <input
          id="api-key"
          onChange={(event) => setDraft(event.target.value)}
          placeholder="X-API-Key"
          type="password"
          value={draft}
        />
        <button className="button button-light" type="submit">
          Connect
        </button>
        <button
          aria-label="Refresh dashboard"
          className="icon-button"
          disabled={busy || !apiKey}
          onClick={onRefresh}
          type="button"
        >
          <RefreshCw className={busy ? "spin" : ""} size={16} />
        </button>
      </form>
    </header>
  );
}
