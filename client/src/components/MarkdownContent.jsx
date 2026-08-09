import ReactMarkdown from 'react-markdown';

/**
 * Renders AI responses as Markdown.
 * Styling lives in index.css under the `.md-content` classes so code blocks,
 * lists and inline code all get a clean look.
 */
export default function MarkdownContent({ text }) {
  return (
    <div className="md-content text-sm text-slate-800">
      <ReactMarkdown
        components={{
          // Open links in a new tab, safely.
          a: (props) => (
            <a {...props} target="_blank" rel="noreferrer noopener" />
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
