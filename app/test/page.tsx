export default function TestPage() {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>Deployment Test</h1>
      <p>If you can see this, the deployment was successful.</p>
      <p>Timestamp: {new Date().toISOString()}</p>
      <p>Commit: 07a8629c</p>
    </div>
  );
}
