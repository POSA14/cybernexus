import { createManualEvent } from "./actions";

export function EventForm() {
  return (
    <details className="event-entry">
      <summary className="secondary-button">Record an event</summary>
      <form action={createManualEvent} className="event-form">
        <label>
          Event title
          <input name="title" minLength={3} maxLength={160} placeholder="e.g. Repeated failed sign-ins" required />
        </label>
        <div className="form-row">
          <label>
            Source
            <input name="source" minLength={2} maxLength={80} placeholder="Identity, endpoint..." required />
          </label>
          <label>
            Asset <span className="optional-label">Optional</span>
            <input name="asset" maxLength={120} placeholder="Host or service" />
          </label>
        </div>
        <div className="form-row">
          <label>
            Severity
            <select name="severity" defaultValue="medium">
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
          <label>
            Observed at
            <input name="occurredAt" type="datetime-local" required />
          </label>
        </div>
        <label>
          Analyst notes <span className="optional-label">Optional</span>
          <textarea name="description" maxLength={2000} rows={3} placeholder="Add relevant context" />
        </label>
        <button className="primary-button" type="submit">Save event</button>
      </form>
    </details>
  );
}
