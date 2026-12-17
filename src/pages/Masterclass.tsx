import { Link } from 'react-router-dom';
import { Download, ExternalLink } from 'lucide-react';

const VIDEO_ID = 'fTpQWKlIUnQ';

const topics = [
  { title: 'Plan with Claude', text: 'Turn a business idea and a spreadsheet into a clear build prompt.' },
  { title: 'Build the backend', text: 'Set up tables, security and files in Supabase.' },
  { title: 'Create the app', text: 'Use Bolt to put a working storefront on top of your data.' },
  { title: 'Keep and connect it', text: 'Save your code in GitHub and send order emails with Resend.' },
];

const file = (name: string) => `${import.meta.env.BASE_URL}resources/${name}`;

const downloads = [
  {
    title: 'Small Business Setup Agent',
    text: 'Attach it to a Claude chat and type "Start my setup."',
    links: [{ label: 'Markdown', name: 'Small-Business-Setup-Agent.md' }],
  },
  {
    title: 'Summary guide',
    text: 'Tools, costs, build steps, security essentials and Q&A.',
    links: [
      { label: 'PDF', name: 'Small-Business-DIY-Summary-Guide.pdf' },
      { label: 'Markdown', name: 'Small-Business-DIY-Summary-Guide.md' },
    ],
  },
  {
    title: 'Transcript',
    text: 'Machine transcription of the session, not yet proofread.',
    links: [
      { label: 'PDF', name: 'Small-Business-DIY-Transcript.pdf' },
      { label: 'Markdown', name: 'Small-Business-DIY-Transcript.md' },
    ],
  },
];

const bigIdea = [
  { title: 'One source of truth', text: 'Products, customers and orders live in linked tables. The website only presents them.' },
  { title: 'Plan in chat first', text: 'Get the build prompt about 90% right in Claude before pasting it into the builder.' },
  { title: 'Build, then edit outside the builder', text: 'Use it for the scaffolding, move the code to GitHub, and make later changes with Claude Code.' },
];

export default function Masterclass() {
  return (
    <div className="max-w-4xl mx-auto">
      <p className="mb-5">
        <a
          href="https://www.2516technologies.com/masterclass/"
          style={{ display: 'inline-block', background: '#b5654a', color: '#fff', borderRadius: 6, padding: '8px 16px', font: '600 14px/20px Inter, system-ui, sans-serif' }}
        >
          &larr; Back to Hub
        </a>
      </p>

      <header className="text-center mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-orange-400 mb-3">Masterclass recording</p>
        <h1 className="text-3xl sm:text-4xl font-display font-semibold mb-4">Small Business Infrastructure: DIY Masterclass</h1>
        <p className="text-stone-400 max-w-2xl mx-auto">
          See how the pieces of a small business app fit together, using Ember Vine, an invented hot sauce company, as the example.
        </p>
      </header>

      <div className="card overflow-hidden aspect-video">
        <iframe
          className="w-full h-full"
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?rel=0`}
          title="Small Business Infrastructure: DIY Masterclass"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <p className="mt-3 text-center text-sm text-stone-500">
        Trouble playing?{' '}
        <a href={`https://youtu.be/${VIDEO_ID}`} target="_blank" rel="noreferrer" className="text-orange-400 hover:text-orange-300">
          Watch on YouTube
        </a>
      </p>

      <section className="mt-12">
        <h2 className="text-2xl font-display font-semibold mb-5 text-center">What's covered</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {topics.map((t) => (
            <div key={t.title} className="card p-6">
              <h3 className="font-semibold text-orange-400 mb-2">{t.title}</h3>
              <p className="text-sm text-stone-300">{t.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-display font-semibold mb-5 text-center">The big idea</h2>
        <ul className="card divide-y divide-stone-800">
          {bigIdea.map((i) => (
            <li key={i.title} className="p-5">
              <span className="font-semibold text-stone-100">{i.title}. </span>
              <span className="text-stone-300">{i.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-display font-semibold mb-5 text-center">Class resources</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {downloads.map((d) => (
            <div key={d.title} className="card p-6 flex flex-col">
              <h3 className="font-semibold text-orange-400 mb-2">{d.title}</h3>
              <p className="text-sm text-stone-300 mb-4 flex-1">{d.text}</p>
              <div className="flex flex-wrap gap-2">
                {d.links.map((l) => (
                  <a key={l.name} href={file(l.name)} download className="btn-secondary !py-1.5 inline-flex items-center gap-1.5">
                    <Download className="w-4 h-4" /> {l.label}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-12 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">Visit the Ember Vine demo store</Link>
        <a href="https://github.com/2516Technologies/Ember-Vine" target="_blank" rel="noreferrer" className="btn-secondary inline-flex items-center gap-1.5">
          View the code on GitHub <ExternalLink className="w-4 h-4" />
        </a>
      </div>
      <p className="mt-6 text-center text-sm text-stone-500">
        Questions? <a href="mailto:mark@2516technologies.com" className="text-orange-400 hover:text-orange-300">mark@2516technologies.com</a>
      </p>
    </div>
  );
}
