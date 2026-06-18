import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  label?: string;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: "2rem", maxWidth: 480 }}>
          <h2 style={{ marginBottom: "0.5rem" }}>
            {this.props.label ?? "Fehler"} konnte nicht geladen werden
          </h2>
          <p style={{ opacity: 0.6, fontSize: "0.875rem", marginBottom: "1rem" }}>
            {this.state.error.message}
          </p>
          <button onClick={() => this.setState({ error: null })}>Erneut versuchen</button>
        </div>
      );
    }
    return this.props.children;
  }
}
