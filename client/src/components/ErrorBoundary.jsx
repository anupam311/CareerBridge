import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error("CareerBridge render error:", error, info); }
  render() {
    if (this.state.error) return <main className="screen-center"><section className="panel" style={{maxWidth: 620, padding: 28}}><h1>CareerBridge could not render this page</h1><p>{this.state.error.message}</p><button className="btn btn-primary" onClick={() => window.location.reload()}>Reload application</button></section></main>;
    return this.props.children;
  }
}
