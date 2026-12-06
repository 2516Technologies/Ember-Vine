import { Link } from 'react-router-dom';

const VIDEO_ID = 'fTpQWKlIUnQ';

const topics = [
  { title: 'Plan with Claude', text: 'Turn a business idea and a spreadsheet into a clear build prompt.' },
  { title: 'Build the backend', text: 'Set up tables, security and files in Supabase.' },
  { title: 'Create the app', text: 'Use Bolt to put a working storefront on top of your data.' },
  { title: 'Keep and connect it', text: 'Save your code in GitHub and send order emails with Resend.' },
];

export default function Masterclass() {
  return (
    <div className="max-w-4xl mx-auto">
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

      <div className="mt-12 text-center">
        <p className="text-stone-400 mb-4">Explore the demo store built for the class.</p>
        <Link to="/shop" className="btn-primary">Browse the sauces</Link>
      </div>
    </div>
  );
}
