import { IconCap, IconCrop, IconDocument, IconDownload, IconUpload } from './icons';

const STEPS = [
  { Icon: IconCap, title: 'Choose your exam', text: 'Pick UKPSC, UKSSSC, Uttarakhand D.El.Ed, SSC or Customize Image.' },
  { Icon: IconDocument, title: 'Choose a document', text: 'The exact pixel size and ratio load automatically and lock.' },
  { Icon: IconUpload, title: 'Upload your image', text: 'Drag & drop a JPG, JPEG or PNG. Nothing leaves your browser.' },
  { Icon: IconCrop, title: 'Crop, zoom, rotate', text: 'The crop box stays locked to the required ratio — no stretching, ever.' },
  { Icon: IconDownload, title: 'Download', text: 'Exact dimensions, verified file size and the correct extension.' },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-16 border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="border-l-4 border-yellow-400 pl-3 text-xl font-extrabold text-black">
          How It Works
        </h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map(({ Icon, title, text }) => (
            <li key={title} className="rounded-xl border border-yellow-200/80 bg-[#FEF9E7] p-4 text-center">
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-300/70 text-black">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-black">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
