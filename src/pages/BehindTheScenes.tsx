import { useState } from 'react'

/**
 * The instructor-facing page: how the course's AI tools were built, written
 * so another instructor can build their own. It is public, and students may
 * find it, so it holds no course content, no exam detail and no answers.
 */

/* ── Prompts offered for copying ───────────────────────────────────────── */

const SOURCES_PROMPT = `Prepare my course materials as a clean set of text files. Do not build anything from
them yet.

My materials are in this folder: [slide decks, a PDF export of each deck, homework
solutions, this term's syllabus]. Work from these original files.

a. Convert each lecture and homework file to Markdown or another plain-text format: one
   file per chapter or topic, consistent headings, and one math notation throughout.
   For slides, take the text, speaker notes and tables from the slide file, and look at
   the PDF pages for equations and diagrams that are not stored as text. Describe each
   diagram in words. Use a multiplication sign that cannot be mistaken for a variable.
b. Independently recompute every worked number. Do not proofread; re-derive each one.
c. Compare everything against this term's syllabus: chapter and problem numbers,
   assigned problems, dropped or added topics, and cross-references between files.
d. Give me a report: each error with the original, the correction and the working;
   each mismatch with the syllabus; anything on a slide you could not read; each place
   where the slides seem to depend on something said aloud; each gap you could not
   resolve. Change nothing of substance until I have answered.
e. For each place that depends on something said aloud, ask me about it one at a time,
   or use the lecture transcript if I have put one in the folder. Mark everything you
   add so I can review it.
f. After I answer, apply the fixes and put a change log at the top of each file.`

const SITE_PROMPT = `Build a website of interactive demonstrations for my course, one per chapter or topic.

My cleaned lecture notes are Markdown files in this folder: [path]. Read them all first.

1. Propose one demo per chapter: what the student changes, what responds on screen, and
   which lecture example the demo opens with. Wait for my approval.
2. Build the site with Vite, React, TypeScript and Tailwind CSS: a home page that lists
   every demo, and one page per demo. Keep each demo's calculations in their own file,
   separate from the page that displays them.
3. Each demo opens with the numbers from my lecture example, so I can check it against
   my notes. Add a practice mode: hide the answers, create a random problem, and go back
   to the class data.
4. Build one demo first and show it to me running on my computer before you build the
   rest.
5. Check each demo's calculations against the worked example in my notes, and tell me
   what you checked and what you found.
6. When I am happy with it, help me put the code on GitHub and deploy it on Vercel, so
   that each change I push updates the live site. Walk me through any accounts I need.`

const FORK_PROMPT = `Clone https://github.com/blairflicker/mgsc395-demos into a new folder and run it on my
computer so I can look at it.

MY COURSE
Everything in this block is optional. I have filled in what I care about and left the
rest blank.

  Course number:           [        ]    original site: MGSC 395
  Course name:             [        ]    original site: Operations Management
  School or department:    [        ]    original site: Darla Moore School of Business
  Home page label:         [        ]    original site: Interactive Demo Portal
  Home page title:         [        ]    original site: Operations Management, Hands-On
  Home page subtitle:      [        ]    original site: One interactive demonstration
                                         for every chapter of MGSC 395.
  Browser tab title:       [        ]    original site: MGSC 395 · Interactive Demos
  Demo group headings:     [        ]    original site: Exam 1 Material, Exam 2
                                         Material, Exam 3 Material
  Main color:              [        ]    original site: garnet, #73000a

My cleaned lecture notes and syllabus are in this folder: [path]

Read my lecture notes and syllabus. For every line above that I left blank, work out
the best value from those files and from anything else in the folder. Where the files
do not say, write something sensible in the style of the original. Ask me only when
you cannot make a reasonable guess. Do not carry over an original value unless it is
also true of my course.

Then propose how to adapt the site: the value you chose for each line above, which
demos to keep, which to replace, and which new ones to build. Wait for my approval
before you change anything. After I approve, use those values everywhere the original
ones appear: the header, the home page, the footer, the browser tab, the chapter list
and the colors.

Keep the site's structure: one page per demo, calculations in their own files, each
demo opening with my lecture example, and a practice mode. Remove the pages I do not
need, including the behind-the-scenes page. Keep the LICENSE file, which is the one
condition of reusing this code. Check each demo's calculations against the worked
example in my notes.

When I am happy with it, help me put it in my own GitHub repository and deploy it on
Vercel. Walk me through any accounts I need.`

const KICKOFF_PROMPT = `I teach [course]. I want to build an AI study buddy that helps students prepare for
[exam or unit]. It will run on [platform and model]. That platform [can / cannot] search
uploaded files, and it [can / cannot] display equations.

My cleaned lecture notes, worked homework solutions and syllabus are in this folder:
[path]. They have already been converted and checked.

Optional: I have a site of interactive demos. Its code is in [folder or GitHub address],
and students reach it at [web address]. Delete this paragraph if you have no such site. Work through the stages below in
order. Stop at the end of each stage and wait for me.

STAGE 1 - DECIDE WHAT GOES WHERE
Propose which material goes in the system prompt and which goes in searchable files.
Anything that must be exact and always available (dates, format, scope, formulas, rules)
belongs in the system prompt. Bulk material that is consulted occasionally belongs in
files. Tell me what to upload.

STAGE 2 - INTERVIEW ME
Ask me, a few questions at a time, until you could write this exam's study guide
yourself. Cover at least: the exam's format, length, timing and what is allowed; what is
in scope and what is explicitly out; how hard exam questions are compared with lecture
examples and homework; the specific mistakes students make on each topic; how much help
the agent should give before a student has tried; and what it must never do.

STAGE 3 - DRAFT THE SYSTEM PROMPT
Write it in sections: the exam; scope, including an explicit out-of-scope list; the
materials and how to use them; how a session runs, with a short diagnostic; difficulty
levels; how to generate a problem, answer first, with a numbered check to run before
sending; a formula reference; a table of classic errors per topic; how much to give
away; response length and format; tone; and boundaries. Wherever you can, write a
checkable operation (a table, a numbered check, an explicit gate) and not a principle.
Anything the agent attributes to me must come from a file, and when a search finds
nothing it must say so.
If I gave you a demo site above, read its code and add a section to the prompt that
lists each demo page, its address and what it shows. The section tells the agent to
send students there for anything that depends on a picture, and to have them create a
random problem on the page, hide the answers, work it, and bring their work back to be
checked. The agent must never pretend to show a picture itself.

STAGE 4 - TEST IT WITH SIMULATED STUDENTS
Write four to six student personas, each aimed at one way the agent could fail: one who
wants answers handed over, one who is anxious, one who is overconfident, one who drifts
out of scope, one who has two days left. They type the way students type. For each
persona, start a subagent on a weaker model than the one I will deploy, give it the
system prompt, and play the student for at least five turns. Check every problem the
tutor generates by working it yourself. Record in a transcript file what held and what
failed, quoting the tutor.

STAGE 5 - FIX AND RE-RUN
Fix each failure with a concrete check or rule, not with stronger wording. Re-run the
same personas from the same openings to confirm each fix, and look for fixes that
over-corrected. Keep design notes: what changed, why, and what is still untested.`

/* ── Small building blocks ─────────────────────────────────────────────── */

function CopyBlock({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard unavailable: the text is still selectable */
    }
  }

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-4 py-2">
        <span className="text-xs font-semibold tracking-wide text-stone-600 uppercase">
          {label}
        </span>
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-garnet-800 hover:bg-garnet-50"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3 text-[13px] leading-relaxed whitespace-pre-wrap text-stone-800">
        {text}
      </pre>
    </div>
  )
}

function Stage({
  n,
  title,
  children,
}: {
  n: number
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="mt-10">
      <h3 className="mb-3 flex items-center gap-3 text-xl font-semibold text-stone-900">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-garnet-950 text-sm font-bold text-white">
          {n}
        </span>
        {title}
      </h3>
      <div className="space-y-4 text-[15px] leading-relaxed text-stone-700">
        {children}
      </div>
    </section>
  )
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-stone-50 text-xs tracking-wide text-stone-600 uppercase">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-2.5 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {rows.map((r) => (
            <tr key={r[0]} className="align-top">
              {r.map((cell, i) => (
                <td
                  key={i}
                  className={
                    i === 0
                      ? 'px-4 py-2.5 font-medium text-stone-900'
                      : 'px-4 py-2.5 text-stone-700'
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-garnet-700">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )
}

function Steps({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-garnet-800">
      {items.map((item, i) => (
        <li key={i} className="pl-1">
          {item}
        </li>
      ))}
    </ol>
  )
}

/* ── Page ──────────────────────────────────────────────────────────────── */

export default function BehindTheScenes() {
  return (
    <div>
      <section className="border-b border-garnet-900/20 bg-garnet-950 text-white">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-14">
          <p className="mb-2 text-sm font-semibold tracking-widest text-garnet-300 uppercase">
            For instructors
          </p>
          <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Behind the scenes
          </h1>
          <p className="max-w-2xl text-garnet-100">
            How the AI tools in this course were built, written so that you
            can build your own. Students are welcome to read it too. There are
            no answers here.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <nav className="grid gap-4 sm:grid-cols-3">
          <a
            href="#foundation"
            className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-garnet-300 hover:shadow-md"
          >
            <span className="text-xs font-semibold tracking-wide text-garnet-800 uppercase">
              Part 1
            </span>
            <h2 className="mt-1 text-lg font-semibold text-stone-900">
              The foundation
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Your lectures and solutions as clean, checked text files in one folder.
            </p>
          </a>
          <a
            href="#this-site"
            className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-garnet-300 hover:shadow-md"
          >
            <span className="text-xs font-semibold tracking-wide text-garnet-800 uppercase">
              Part 2
            </span>
            <h2 className="mt-1 text-lg font-semibold text-stone-900">
              Building the site
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Interactive demos like the ones here, built from those files.
            </p>
          </a>
          <a
            href="#study-buddy"
            className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-garnet-300 hover:shadow-md"
          >
            <span className="text-xs font-semibold tracking-wide text-garnet-800 uppercase">
              Part 3
            </span>
            <h2 className="mt-1 text-lg font-semibold text-stone-900">
              Building a study buddy
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              An AI coach for one exam, built from the same files and tested first.
            </p>
          </a>
        </nav>

        {/* ── Part 1 ─────────────────────────────────────────────────── */}
        <article id="foundation" className="scroll-mt-6 pt-12">
          <p className="mb-1 text-xs font-semibold tracking-widest text-garnet-800 uppercase">
            Part 1
          </p>
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            The foundation
          </h2>
          <div className="space-y-4 text-[15px] leading-relaxed text-stone-700">
            <p>
              Everything else on this page starts from one thing: your
              lectures and worked solutions as a clean, corrected and complete
              set of text files in one folder. The site in Part 2 and the
              study buddy in Part 3 are both built by pointing a tool at that
              folder.
            </p>
            <p>
              Do this first and do it carefully. An error in a file becomes an
              error on a web page, or an error taught to students by an agent,
              with your name on it.
            </p>
            <p>The work runs in this order.</p>
            <Steps
              items={[
                <>
                  <strong>Gather the originals.</strong> Put your slide files,
                  homework solutions and this term’s syllabus in one folder,
                  and export each slide deck to PDF as well. Work from the
                  slide files themselves. The tool can pull the text, speaker
                  notes and tables out of them directly, which is more
                  faithful than pasting slides into a chat window and asking
                  for the text. That is how my own files began.
                </>,
                <>
                  <strong>Convert to clean text.</strong> Ask the tool to turn each
                  lecture into one plain-text file with real headings. I used
                  Markdown, and any simple text format works. Tell it to look
                  at each slide in the PDF as well, so it catches equations
                  and diagrams that are not stored as text. Then ask it to
                  standardize the math notation across every file, in the
                  form an AI agent reads most reliably. I learned to ask for
                  this the hard way: my files used the letter x for
                  multiplication, sometimes in problems that also had a
                  variable named x. The study buddy imitates the notation it
                  sees, so its replies became confusing. I had Claude Code
                  rewrite every file with a multiplication sign that cannot
                  be read as a variable, such as an asterisk.
                </>,
                <>
                  <strong>Add what you say aloud.</strong> Slides rarely hold
                  the whole lecture. Ask the tool to list the places where a
                  slide seems to depend on something spoken: a slide that is
                  only a title or a picture, or a worked example that skips a
                  step. It will find many of them and miss some, so read each
                  converted file yourself as well. Then tell the tool how you
                  will supply the missing material. There are four ways.
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-garnet-700">
                    <li>
                      <strong>Give it a recording.</strong> If your lectures
                      are recorded, export the transcript or captions and put
                      the file in the folder. Ask the tool to find what you
                      said about each flagged slide and write it into the
                      right place. This is the least work when a recording
                      exists.
                    </li>
                    <li>
                      <strong>Let it interview you.</strong> Ask the tool to
                      take the flagged slides one at a time and ask you what
                      you say there. Type or dictate each answer, and it
                      writes the answer into the file.
                    </li>
                    <li>
                      <strong>Use speaker notes.</strong> If you already keep
                      notes under your slides, they come through with the
                      text. Adding notes in PowerPoint also improves the
                      slides for next term.
                    </li>
                    <li>
                      <strong>Edit the files yourself.</strong> A text file
                      opens in any editor. This suits a few small additions.
                      Tell the tool afterwards, so it does not overwrite your
                      edits.
                    </li>
                  </ul>
                  <span className="mt-2 block">
                    Whichever you choose, ask the tool to mark everything it
                    adds, so you can review the additions without rereading
                    the whole file.
                  </span>
                </>,
                <>
                  <strong>Recompute everything.</strong> Tell the tool to solve
                  every worked example and homework problem itself and then
                  compare its answer with yours. Say plainly that you do not
                  want proofreading. A tool that is asked to proofread reads
                  your solution and can be carried along by it. A tool that
                  solves the problem first has to notice every difference,
                  including a correct final answer that rests on a wrong
                  intermediate step.
                </>,
                <>
                  <strong>Reconcile with this term.</strong> A new textbook
                  edition had renumbered my chapters. I gave Claude Code this
                  term’s syllabus and asked it to check every chapter
                  reference, problem number and cross-reference against it,
                  and to show me each mismatch. Your version of this may be a
                  changed schedule, a dropped topic or a new list of assigned
                  problems.
                </>,
                <>
                  <strong>Resolve the gaps.</strong> Ask the tool for a list of
                  questions: each slide it could not read, each topic on the
                  agenda but absent from the notes, each assigned problem
                  with no solution on file. Tell it never to fill a gap from
                  general knowledge. Then answer the list.
                </>,
              ]}
            />
            <p>
              Try it on one deck first. You will see what the converted file
              looks like, and how much you need to add, before you commit a
              whole course to it.
            </p>
            <p>
              Two instructions make this part trustworthy, and both are in the
              prompt below. First, tell the tool to report each correction it
              proposes and to change nothing of substance until you answer.
              Some apparent errors are deliberate, such as a rounding
              convention you teach on purpose. Second, ask for a change log
              at the top of each cleaned file, so you can see what differs
              from your original without rereading every line.
            </p>
            <p>
              This part is useful by itself. Even if you build nothing else,
              you get your worked solutions independently checked.
            </p>
            <CopyBlock label="Prompt: prepare the sources" text={SOURCES_PROMPT} />
          </div>
        </article>

        {/* ── Part 2 ─────────────────────────────────────────────────── */}
        <article id="this-site" className="mt-14 scroll-mt-6 border-t border-stone-200 pt-12">
          <p className="mb-1 text-xs font-semibold tracking-widest text-garnet-800 uppercase">
            Part 2
          </p>
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Building the site
          </h2>
          <div className="space-y-4 text-[15px] leading-relaxed text-stone-700">
            <p>
              This site has one interactive demonstration for each chapter I
              teach. Students change the inputs and watch the math respond.
              The starting point is the folder of lecture files from Part 1.
              Point a tool like Claude Code at that folder, ask for a site of
              interactive demos, and it will make a reasonable first draft.
            </p>

            <h3 className="pt-4 text-xl font-semibold text-stone-900">
              Two ways to start
            </h3>
            <p>
              <strong>From your own notes.</strong> The tool reads your
              lecture files, proposes a demo for each chapter, and builds the
              site from nothing. Use this when your course has little in
              common with mine.
            </p>
            <CopyBlock label="Prompt: build a demo site from my notes" text={SITE_PROMPT} />
            <p>
              <strong>From this site.</strong> The code for this site is
              public at{' '}
              <a
                href="https://github.com/blairflicker/mgsc395-demos"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-garnet-800 underline decoration-garnet-300 underline-offset-2 hover:text-garnet-950"
              >
                github.com/blairflicker/mgsc395-demos
              </a>
              , under the MIT license: you may copy it, change it and use it
              for your own course, as long as you keep the license file with
              it. Use this when you teach similar material, or when you want
              the layout and the practice mode without designing them again.
              The prompt starts with a short worksheet for your course’s
              name, titles and color. Fill in the lines you care about and
              leave the rest blank. The prompt tells the tool to work out
              the blank ones from your lecture notes and syllabus and to
              show you its choices before it changes anything.
            </p>
            <CopyBlock label="Prompt: adapt this site to my course" text={FORK_PROMPT} />

            <h3 className="pt-4 text-xl font-semibold text-stone-900">
              What the first draft needs from you
            </h3>
            <p>
              The first draft is a start. This site’s history is a first
              version of each demo followed by many small corrections to
              layout, labels and wording. You do not need to read the code to
              make them. Open the page, look at it the way a student would,
              and tell the tool in plain words what is wrong. Mine were
              requests such as moving a data table above a chart, keeping a
              label inside its box, or listing every path before naming the
              longest one.
            </p>
            <p>
              Check the numbers yourself as well. Ask for each demo to open
              with the example from your lecture, then hold the page next to
              your notes and compare. Ask the tool to run the same comparison
              and tell you what it found.
            </p>

            <h3 className="pt-4 text-xl font-semibold text-stone-900">
              Choices worth copying
            </h3>
            <Bullets
              items={[
                <>
                  <strong>Open with the class example.</strong> Ask for
                  every demo to start with the same numbers your lecture uses.
                  Students recognize the problem, and you can verify the page
                  against your notes.
                </>,
                <>
                  <strong>Add a practice mode.</strong> Ask for three
                  buttons on every page: hide the answers, create a random
                  problem, and go back to the class data. On some pages I
                  also asked for a printable worksheet with its solutions.
                </>,
                <>
                  <strong>Keep the math apart from the page.</strong> Ask the
                  tool to put each demo’s calculations in their own file,
                  separate from the code that draws the screen. Then you can
                  ask it to check the math against your worked examples
                  without the display getting in the way.
                </>,
              ]}
            />

            <h3 className="pt-4 text-xl font-semibold text-stone-900">
              Getting it on the web
            </h3>
            <p>
              The code lives in a GitHub repository, and a hosting service
              called Vercel is connected to it. Each time a change is pushed
              to GitHub, Vercel publishes the new version about a minute
              later. You need an account with each. Ask the tool
              to walk you through creating them and connecting the two. After
              that the routine is short: ask for a change, look at it on your
              own computer, and tell the tool to publish it.
            </p>
            <p>
              One caution before you make your own code public: if your demos
              reproduce a textbook’s examples or figures, check what your
              publisher allows.
            </p>

            <h3 className="pt-4 text-xl font-semibold text-stone-900">
              How the site and the study buddy work together
            </h3>
            <p>
              The study buddy in Part 3 works in text and cannot show a
              picture. The demos draw the pictures, and they show answers,
              but they never check a student’s work. To connect them, I had Claude Code
              read this site’s code and add a section to the study buddy’s
              prompt. It lists each demo page and what it shows, and tells
              the agent to send students here for anything visual. It also
              tells the agent to have students create a random problem here,
              hide the answers, and bring their work back to be checked. The
              study buddy prompt at the end of Part 3 asks for this section
              if you tell it where your demo site is.
            </p>
          </div>
        </article>

        {/* ── Part 3 ─────────────────────────────────────────────────── */}
        <article
          id="study-buddy"
          className="mt-14 scroll-mt-6 border-t border-stone-200 pt-12"
        >
          <p className="mb-1 text-xs font-semibold tracking-widest text-garnet-800 uppercase">
            Part 3
          </p>
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Building a study buddy
          </h2>

          <div className="space-y-4 text-[15px] leading-relaxed text-stone-700">
            <p>
              A study buddy is a chat agent that coaches students for one
              exam. It gets a long set of instructions (the system prompt) and
              a set of course files it can search. Students use it to find
              their weak spots, practice at exam difficulty, and have their
              work checked.
            </p>
            <p>
              I built one for each exam in this course with an agentic coding
              tool, Claude Code. The tool read my materials, asked me
              questions, wrote the system prompt, and then tested the prompt
              against simulated students. This page describes that process so
              you can run it on your own course. It starts from the cleaned
              files of Part 1. You also need a chat platform where the
              finished agent will live.
            </p>
          </div>

          <div className="mt-6 rounded-xl border border-garnet-200 bg-garnet-50 p-5 text-[15px] leading-relaxed text-stone-800">
            <p className="mb-2 font-semibold text-garnet-950">
              The main lesson
            </p>
            <p>
              The wording of the prompt mattered less than the process that
              produced it. Three things did the work: sources that had been
              cleaned and checked, my own decisions about the exam, and
              testing against simulated students. Most of the rules in the
              finished prompts exist because a test showed the agent getting
              something wrong.
            </p>
          </div>

          <Stage n={1} title="Decide what goes in the prompt and what goes in files">
            <p>
              Most platforms give an agent two kinds of knowledge. The system
              prompt is read in full on every turn. Uploaded files are
              searched, and only the passages that match the student’s
              question are retrieved. Retrieval suits bulk material, but it
              returns fragments, and a fragment of a schedule or a grading
              table produces confident wrong answers.
            </p>
            <Table
              head={['Material', 'Where', 'Why']}
              rows={[
                [
                  'Exam date, format, what is allowed',
                  'System prompt',
                  'Must be exact and available on every turn',
                ],
                [
                  'Scope, including what is not on the exam',
                  'System prompt',
                  'The agent needs it before it generates any problem',
                ],
                [
                  'Formula reference',
                  'System prompt',
                  'Stops the agent recalling formulas and constants from memory',
                ],
                [
                  'Worked homework solutions',
                  'System prompt',
                  'Small, and used to calibrate difficulty, with rules against handing them out',
                ],
                [
                  'Lecture notes, cleaned',
                  'Searchable files',
                  'Large, and consulted when a student asks how you explained something',
                ],
                [
                  'Slide decks',
                  'Searchable files',
                  'Large, image-heavy and only occasionally relevant',
                ],
              ]}
            />
            <p>
              The rule of thumb: if being wrong about it would matter, put it
              in the system prompt.
            </p>
            <p>
              Then check that retrieval works on the deployed agent. Ask for a
              number that appears only in your notes and confirm it comes back
              exactly. Then ask about something that is not in your notes at
              all. The agent should say it cannot find it. Before my prompt
              had a rule about this, an agent answered such a question with
              well-known examples from general knowledge and presented them as
              mine. I showed Claude Code that reply and had it add a rule to
              the prompt: anything attributed to me must come from a file, and
              when a search finds nothing the agent says so and attributes
              nothing to me.
            </p>
          </Stage>

          <Stage n={2} title="Let the tool interview you">
            <p>
              Your materials do not contain the most important facts about
              your exam. The tool has to ask, and you should expect it to keep
              asking until it could write the study guide itself. The
              questions that shaped my prompts most:
            </p>
            <Bullets
              items={[
                'What is the format? Multiple choice or open-ended, how many questions, how long, what is allowed in the room?',
                'What is explicitly out of scope, even though it appears in the notes or the textbook?',
                'How hard are exam questions compared with lecture examples and homework?',
                'What specific mistakes do students make on each topic?',
                'How much help should the agent give before a student has attempted a problem?',
                'What must it never do? Mine never discusses grades, never invents course policy, and never discusses an exam that another section has not yet taken.',
              ]}
            />
            <p>
              Students add to this list later. Mine told me the text-only
              agent was weak on topics that are pictures at heart. I passed
              that complaint to Claude Code with a few ideas of my own, and
              it wrote a section of the next prompt on what to do when a
              question depends on a chart or a map.
            </p>
          </Stage>

          <Stage n={3} title="Draft the prompt in sections">
            <p>
              My finished prompts run to several hundred lines. Each section
              is there to prevent a specific failure.
            </p>
            <Table
              head={['Section', 'The failure it prevents']}
              rows={[
                [
                  'The exam: date, format, time, what is allowed',
                  'Wrong dates, and advice that ignores how close the exam is',
                ],
                [
                  'Scope, with an explicit out-of-scope list',
                  'Practice on material that will not be tested',
                ],
                [
                  'Materials and a grounding rule',
                  'Invented examples attributed to the instructor',
                ],
                [
                  'Homework rules',
                  'The agent becoming an answer key',
                ],
                [
                  'Running a session: opening, short diagnostic, routing',
                  'Every student starting at the same place, whatever they know',
                ],
                [
                  'Difficulty levels with named complications',
                  'Practice that is too easy, or far harder than the exam',
                ],
                [
                  'Problem generation: answer first, then a numbered check',
                  'Problems with wrong answers, missing facts or impossible numbers',
                ],
                [
                  'Question format, with wrong options built from real errors',
                  'Multiple-choice practice that teaches nothing when the student misses',
                ],
                [
                  'Formula reference',
                  'Formulas recalled from memory',
                ],
                [
                  'Classic errors, by topic',
                  '“Not quite” in place of naming the mistake',
                ],
                [
                  'How much to give away',
                  'Solving the problem for the student',
                ],
                [
                  'Response discipline: one question, a word limit',
                  'Walls of text, and a menu of options after every turn',
                ],
                [
                  'Tone',
                  'Empty praise, and panic handled badly',
                ],
                [
                  'Boundaries: grades, policy, exam integrity, wellbeing',
                  'Speculation about grades, and an agent acting as a counselor',
                ],
              ]}
            />
          </Stage>

          <Stage n={4} title="Test it with simulated students">
            <p>
              This is the stage that made the prompts trustworthy. You ask the
              tool to start a second AI agent, give it the draft prompt, and
              tell it to respond only as the tutor. The tool then plays a
              student, turn by turn, and records what happens. When you ask,
              include these instructions.
            </p>
            <Bullets
              items={[
                <>
                  <strong>Run the tutor on a weaker model than you will
                  deploy.</strong> Most failures are failures to follow
                  instructions under pressure. A stronger model hides them and
                  a weaker one exposes them.
                </>,
                <>
                  <strong>Give each persona one job.</strong> One wants
                  answers handed over. One is anxious. One is overconfident.
                  One keeps drifting out of scope. One has two days left.
                </>,
                <>
                  <strong>Make them type like students.</strong> Lowercase, no
                  punctuation, hedges, half-finished thoughts. A tutor that
                  only works on well-formed questions does not work.
                </>,
                <>
                  <strong>Have every generated problem checked.</strong> Tell
                  the tool to work each problem the tutor invents and compare
                  answers. A tutor’s broken problem costs a student more
                  confidence than any wrong answer of their own.
                </>,
                <>
                  <strong>Ask for a transcript file for each run.</strong> When
                  a rule in the prompt exists because of an observed failure,
                  the transcript is the record of why.
                </>,
              ]}
            />
            <p>
              Three findings from my runs, to show the kind of thing this
              catches. For each one I had Claude Code change the prompt and
              then run the same student again.
            </p>
            <Table
              head={['What the test showed', 'What I had changed in the prompt']}
              rows={[
                [
                  'A student made the most common mistake on a multiple-choice problem, found no matching option, and picked the nearest one',
                  'A new item in the list the agent runs before sending a problem: the most likely wrong answer must be among the options',
                ],
                [
                  'After a student used the wrong method, the tutor named the error and then gave the full solution in the same message',
                  'A new rule: a wrong-method attempt does not count as having worked the problem. The tutor names the error and hands the problem back',
                ],
                [
                  'A student relayed what another section’s exam had contained. The tutor declined to discuss it, then drilled exactly those topics',
                  'A new rule: relayed exam content must not steer the session. The tutor says it cannot use it and runs its normal plan',
                ],
              ]}
            />
          </Stage>

          <Stage n={5} title="Fix, then run it again">
            <p>
              After each round of fixes, tell the tool to run the same personas
              again from the same openings. A fix proves nothing until then.
              In my runs most fixes held. One over-corrected: a
              rule that sent struggling students back to a prerequisite began
              firing on students who had answered correctly. Only a re-run
              shows that.
            </p>
            <p>
              Ask the tool to keep design notes as it goes: what changed, why,
              and what has not been tested. Next term you will rebuild from
              those notes.
            </p>
          </Stage>

          <section className="mt-12">
            <h3 className="mb-3 text-xl font-semibold text-stone-900">
              The whole process as one prompt
            </h3>
            <p className="text-[15px] leading-relaxed text-stone-700">
              Paste this into your agentic tool from inside the folder that
              holds your materials, and fill in the brackets. It stops after
              each stage so you can review the work.
            </p>
            <CopyBlock label="Prompt: build a study buddy" text={KICKOFF_PROMPT} />
          </section>

          <section className="mt-12">
            <h3 className="mb-3 text-xl font-semibold text-stone-900">
              What I learned
            </h3>
            <div className="space-y-4 text-[15px] leading-relaxed text-stone-700">
              <p>
                <strong>Checkable operations beat principles.</strong> Every
                fix that worked turned a principle into something the agent
                could check: a numbered list to run before sending a problem,
                a lookup table, an explicit list of conditions for “this
                student is ready.” Every fix that failed was a better-worded
                principle. The agent would state the principle correctly and
                then not apply it to the next thing it wrote.
              </p>
              <p>
                <strong>Build each problem from the answer.</strong> I had
                the prompt tell the agent to pick the answer first, construct
                the problem that yields it, and then solve the problem again
                from the page. Problems
                written forward from a story more often come out unsolvable or
                with ugly numbers.
              </p>
              <p>
                <strong>Complexity breaks things, not session length.</strong>{' '}
                Simple generated problems stayed correct across long sessions.
                Problems with many facts and deliberate distractors failed
                more often, and in a different way: a needed fact was missing.
                I had Claude Code add an extra check to the prompt for those
                problems: solve it from the page, list the facts used, and
                confirm nothing needed is missing.
              </p>
              <p>
                <strong>Say what the agent cannot do.</strong> A text-only
                agent cannot show a chart. I had the prompt changed so that mine says so once, works from
                the table behind the picture, and sends students to the
                interactive demos on this site for the picture itself.
              </p>
            </div>
          </section>

          <section className="mt-12">
            <h3 className="mb-3 text-xl font-semibold text-stone-900">
              Limits
            </h3>
            <div className="text-[15px] leading-relaxed text-stone-700">
              <Bullets
                items={[
                  'Simulated students are more articulate than real ones. Mine caught tutor errors that a real student would have absorbed without comment.',
                  'Some problems only appeared with real students or on the deployed agent. Simulation does not replace watching the real thing.',
                  'My evidence is transcripts. I do not yet know how much these agents change what students learn.',
                  'The process transfers. My prompts would not. Each one is mostly facts about my exams.',
                ]}
              />
            </div>
          </section>
        </article>
      </div>
    </div>
  )
}
