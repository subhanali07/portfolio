const NotebookPage = ({ children, className = "" }) => (
  <div className={`notebook-page ${className}`}>{children}</div>
);

export default NotebookPage;
