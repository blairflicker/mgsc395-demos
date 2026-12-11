import { useState } from 'react'

/**
 * The instructor-facing page: how the course's AI tools were built, written
 * so another instructor can build their own. It is public, and students may
 * find it, so it holds no course content, no exam detail and no answers.
 */

/* ── Prompts offered for copying ───────────────────────────────────────── */

const SOURCES_PROMPT = `Prepare my course materials for an AI study buddy. Do not draft the agent's prompt yet.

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
e. After I answer, apply the fixes and put a change log at the top of each file.`

const KICKOFF_PROMPT = `I teach [course]. I want to build an AI study buddy that helps students prepare for
[exam or unit]. It will run on [platform and model]. That platform [can / cannot] search
uploaded files, and it [can / cannot] display equations.

My materials are in this folder: [syllabus, slide decks, a PDF export of each deck,
homework solutions, and any earlier prompt]. Work through the stages below in order. Stop at the end of each stage
and wait for me.

STAGE 1 - PREPARE THE SOURCES
Work from my original files. Convert each lecture and homework file to Markdown or
another plain-text format: one file per chapter or topic, consistent headings, one math
notation throughout, and a multiplication sign that cannot be mistaken for a variable.
For slides, take the text, speaker notes and tables from the slide file, and look at the
PDF pages for equations and diagrams that are not stored as text. Independently
recompute every worked number; re-derive, do not proofread. Compare everything against
this term's syllabus: numbering, assigned problems, dropped or added topics,
cross-references. Report each error with the original, the correction and the working;
anything you could not read; each place where the slides seem to depend on something
said aloud; and each gap you could not resolve. Change nothing of substance until I answer. Then apply the fixes and put a
change log at the top of each file.

STAGE 2 - INTERVIEW ME
Ask me, a few questions at a time, until you could write this exam's study guide
yourself. Cover at least: the exam's format, length, timing and what is allowed; what is
in scope and what is explicitly out; how hard exam questions are compared with lecture
examples and homework; the specific mistakes students make on each topic; how much help
the agent should give before a student has tried; and what it must never do.

STAGE 3 - DECIDE WHAT GOES WHERE
Propose which material goes in the system prompt and which goes in searchable files.
Anything that must be exact and always available (dates, format, scope, formulas, rules)
belongs in the system prompt. Bulk material that is consulted occasionally belongs in
files. Tell me what to upload.

STAGE 4 - DRAFT THE SYSTEM PROMPT
Write it in sections: the exam; scope, including an explicit out-of-scope list; the
materials and how to use them; how a session runs, with a short diagnostic; difficulty
levels; how to generate a problem, answer first, with a numbered check to run before
sending; a formula reference; a table of classic errors per topic; how much to give
away; response length and format; tone; and boundaries. Wherever you can, write a
checkable operation (a table, a numbered check, an explicit gate) and not a principle.
Anything the agent attributes to me must come from a file, and when a search finds
nothing it must say so.

STAGE 5 - TEST IT WITH SIMULATED STUDENTS
Write four to six student personas, each aimed at one way the agent could fail: one who
wants answers handed over, one who is anxious, one who is overconfident, one who drifts
out of scope, one who has two days left. They type the way students type. For each
persona, start a subagent on a weaker model than the one I will deploy, give it the
system prompt, and play the student for at least five turns. Check every problem the
tutor generates by working it yourself. Record in a transcript file what held and what
failed, quoting the tutor.

STAGE 6 - FIX AND RE-RUN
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
        <nav className="grid gap-4 sm:grid-cols-2">
          <a
            href="#this-site"
            className="rounded-xl border border-dashed border-stone-300 bg-white p-5 opacity-80"
          >
            <span className="text-xs font-semibold tracking-wide text-garnet-800 uppercase">
              Part 1
            </span>
            <h2 className="mt-1 text-lg font-semibold text-stone-900">
              Building this site
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              How the interactive demos were made. Coming soon.
            </p>
          </a>
          <a
            href="#study-buddy"
            className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-garnet-300 hover:shadow-md"
          >
            <span className="text-xs font-semibold tracking-wide text-garnet-800 uppercase">
              Part 2
            </span>
            <h2 className="mt-1 text-lg font-semibold text-stone-900">
              Building a study buddy
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              An AI coach for one exam, built from your own materials and
              tested before students see it.
            </p>
          </a>
        </nav>

        {/* ── Part 1 ─────────────────────────────────────────────────── */}
        <article
          id="this-site"
          className="scroll-mt-6 pt-12"
        >
          <p className="mb-1 text-xs font-semibold tracking-widest text-garnet-800 uppercase">
            Part 1
          </p>
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Building this site
          </h2>
          <p className="text-[15px] leading-relaxed text-stone-700">
            How the interactive demos were made, and how you could make your
            own. Coming soon.
          </p>
        </article>

        {/* ── Part 2 ─────────────────────────────────────────────────── */}
        <article
          id="study-buddy"
          className="mt-14 scroll-mt-6 border-t border-stone-200 pt-12"
        >
          <p className="mb-1 text-xs font-semibold tracking-widest text-garnet-800 uppercase">
            Part 2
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
              you can run it on your own course. You need a tool of that kind,
              a folder with your course materials, and a chat platform where
              the finished agent will live.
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

          <Stage n={1} title="Prepare the sources">
            <p>
              Do this before any prompt is written. The agent will teach from
              your files, so an error in a file becomes an error taught to
              students with your name on it. A clean, corrected and complete
              set of source files was the foundation for everything that
              followed.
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
                  <strong>Convert to clean text.</strong> Each lecture becomes
                  one plain-text file with real headings and one math notation
                  throughout. I used Markdown, and any simple text format
                  works. The PDF lets the tool look at each slide and catch
                  equations and diagrams that are not stored as text. One
                  problem I found along the way: my files used the letter x
                  for multiplication, sometimes in problems that also had a
                  variable named x. The agent imitates the notation it sees,
                  so its replies became confusing. The conversion now uses a
                  multiplication sign that cannot be read as a variable.
                </>,
                <>
                  <strong>Add what you say aloud.</strong> Slides rarely hold
                  the whole lecture. Ask the tool to list the places where a
                  slide seems to depend on something spoken, then read each
                  converted file and fill those in. No tool can do this part
                  for you.
                </>,
                <>
                  <strong>Recompute everything.</strong> Every worked example
                  and homework solution is re-derived independently, not
                  proofread. This catches the mistakes that survive in files
                  used for years, including the kind proofreading misses: a
                  correct final answer that rests on a wrong intermediate
                  step.
                </>,
                <>
                  <strong>Reconcile with this term.</strong> A new textbook
                  edition had renumbered my chapters, so every chapter
                  reference, problem number and cross-reference was checked
                  against the current syllabus. Your version of this may be a
                  changed schedule, a dropped topic or a new list of assigned
                  problems.
                </>,
                <>
                  <strong>Resolve the gaps.</strong> A slide the tool could
                  not read, a topic on the agenda but absent from the notes,
                  or an assigned problem with no solution on file goes on a
                  list of questions for you. The tool should never fill a gap
                  from general knowledge.
                </>,
              ]}
            />
            <p>
              Try it on one deck first. You will see what the converted file
              looks like, and how much you need to add, before you commit a
              whole course to it.
            </p>
            <p>
              Two rules make this stage trustworthy. The tool reports and you
              decide, because some apparent errors are deliberate, such as a
              rounding convention you teach on purpose. And each cleaned file
              carries a change log at the top, so you can see what differs
              from your original without rereading every line.
            </p>
            <p>
              This stage is useful by itself. Even if you never build an
              agent, you get your worked solutions independently checked.
            </p>
            <CopyBlock label="Prompt: prepare the sources" text={SOURCES_PROMPT} />
          </Stage>

          <Stage n={2} title="Decide what goes in the prompt and what goes in files">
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
              mine.
            </p>
          </Stage>

          <Stage n={3} title="Let the tool interview you">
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
              agent was weak on topics that are pictures at heart, and the
              next prompt got a section on what to do when a question depends
              on a chart or a map.
            </p>
          </Stage>

          <Stage n={4} title="Draft the prompt in sections">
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

          <Stage n={5} title="Test it with simulated students">
            <p>
              This is the stage that made the prompts trustworthy. The tool
              starts a second AI agent, gives it the draft prompt, and tells
              it to respond only as the tutor. It then plays a student, turn
              by turn, and records what happens.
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
                  <strong>Check every generated problem by hand.</strong> A
                  tutor’s broken problem costs a student more confidence than
                  any wrong answer of their own.
                </>,
                <>
                  <strong>Keep the transcripts.</strong> When a rule in the
                  prompt exists because of an observed failure, the transcript
                  is the record of why.
                </>,
              ]}
            />
            <p>Three findings from my runs, to show the kind of thing this catches:</p>
            <Table
              head={['What the test showed', 'The fix']}
              rows={[
                [
                  'A student made the most common mistake on a multiple-choice problem, found no matching option, and picked the nearest one',
                  'The check before sending now requires the most likely wrong answer to be among the options',
                ],
                [
                  'After a student used the wrong method, the tutor named the error and then gave the full solution in the same message',
                  'A wrong-method attempt does not count as having worked the problem. The tutor names the error and hands the problem back',
                ],
                [
                  'A student relayed what another section’s exam had contained. The tutor declined to discuss it, then drilled exactly those topics',
                  'Relayed exam content must not steer the session. The tutor runs its normal plan',
                ],
              ]}
            />
          </Stage>

          <Stage n={6} title="Fix, then run it again">
            <p>
              A fix proves nothing until the same personas are re-run from the
              same openings. In my runs most fixes held. One over-corrected: a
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
                <strong>Build each problem from the answer.</strong> The agent
                picks the answer first and constructs the problem that yields
                it, then solves the problem again from the page. Problems
                written forward from a story more often come out unsolvable or
                with ugly numbers.
              </p>
              <p>
                <strong>Complexity breaks things, not session length.</strong>{' '}
                Simple generated problems stayed correct across long sessions.
                Problems with many facts and deliberate distractors failed
                more often, and in a different way: a needed fact was missing.
                Those got an extra check.
              </p>
              <p>
                <strong>Say what the agent cannot do.</strong> A text-only
                agent cannot show a chart. Mine now says so once, works from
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
