/* Culture-fit practice test: question bank and answer key.
   Edit this file to change questions or keyed answers; the page and the answer-key doc read from it.
   Keep it valid JSON between "window.CF = " and the final ";" (double quotes, no trailing commas),
   because the answer-key generator parses it. */
window.CF = {
  "title": "Google Hiring Assessment practice test",
  "company": "Google",
  "values": "Google’s published values",
  "minutes": 70,
  "mins": {"likert": "~20 min", "forced": "~15 min", "sjt": "~35 min"},
  "traits": {
    "AMB": "Navigating ambiguity",
    "OWN": "Ownership & bias to action",
    "COL": "Collaboration & inclusion",
    "HUM": "Intellectual humility",
    "USR": "User focus",
    "INT": "Integrity",
    "GRO": "Growth mindset",
    "DAT": "Data-driven judgment"
  },

  "likert": {
    "title": "Work style",
    "intro": "Rate how much you agree with each statement. Answer for how you actually work today, not how you think you should. Some statements come back in different words; that is deliberate.",
    "scale": ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"],
    "perPage": 6,
    "items": [
      {"id": "a1", "t": "AMB", "text": "When a project has no clear requirements, I make reasonable assumptions and start moving."},
      {"id": "o1", "t": "OWN", "text": "If I see a problem that nobody owns, I take it on rather than waiting to be asked."},
      {"id": "c1", "t": "COL", "text": "I make a point of asking quieter teammates for their views in meetings."},
      {"id": "h1", "t": "HUM", "text": "I change my mind readily when someone shows me better evidence."},
      {"id": "u1", "t": "USR", "text": "When I make a technical decision, I think about how it will affect the people who use the product."},
      {"id": "i1", "t": "INT", "text": "I would report a problem with my own work even if nobody else would ever notice it."},
      {"id": "g1", "t": "GRO", "text": "I seek out feedback on my work, including critical feedback."},
      {"id": "d1", "t": "DAT", "text": "Before I decide, I look for data rather than going with my gut."},
      {"id": "s1", "t": "SD", "text": "I have never been irritated by a colleague."},
      {"id": "a2", "t": "AMB", "r": true, "text": "I find it hard to make progress until someone tells me exactly what is expected."},
      {"id": "o2", "t": "OWN", "r": true, "text": "I would rather wait for my manager’s go-ahead than act on something outside my assigned work."},
      {"id": "c2", "t": "COL", "r": true, "text": "I prefer to work alone because collaborating slows things down."},
      {"id": "h2", "t": "HUM", "r": true, "text": "Once I have made a decision, I find it hard to admit it was wrong."},
      {"id": "u2", "t": "USR", "r": true, "text": "If a feature meets the spec, it doesn’t matter much whether users actually find it useful."},
      {"id": "i2", "t": "INT", "r": true, "text": "Bending a rule is fine if it gets results and nobody is obviously harmed."},
      {"id": "g2", "t": "GRO", "r": true, "text": "I tend to avoid tasks where I might look inexperienced."},
      {"id": "d2", "t": "DAT", "r": true, "text": "I usually trust my instinct over metrics."},
      {"id": "a3", "t": "AMB", "text": "I am comfortable changing direction halfway through a project when priorities shift."},
      {"id": "o3", "t": "OWN", "text": "When a project I’m on is at risk, I raise it early, even if it isn’t my piece that is slipping."},
      {"id": "c3", "t": "COL", "text": "I share credit for successes with the people who helped, even in small ways."},
      {"id": "s2", "t": "SD", "text": "I have never missed a deadline in my career."},
      {"id": "h3", "t": "HUM", "text": "I openly tell my team when I have made a mistake."},
      {"id": "u3", "t": "USR", "text": "I look for chances to hear directly from users, through feedback, research or support tickets."},
      {"id": "i3", "t": "INT", "text": "I handle user data with care even when a shortcut would save time."},
      {"id": "g3", "t": "GRO", "text": "I regularly learn skills outside my immediate role."},
      {"id": "d3", "t": "DAT", "text": "I decide how I will measure success before I start a project."},
      {"id": "a4", "t": "AMB", "r": true, "text": "Unclear goals make me anxious enough that my work slows down."},
      {"id": "o4", "t": "OWN", "text": "I follow through on my commitments even when they become inconvenient."},
      {"id": "c4", "t": "COL", "text": "I adjust how I communicate depending on who I’m working with."},
      {"id": "h4", "t": "HUM", "text": "I actively look for people who will challenge my ideas."},
      {"id": "s3", "t": "SD", "text": "I always agree with every decision my manager makes."},
      {"id": "u4", "t": "USR", "text": "I would push back on a deadline if shipping on time meant a poor experience for users."},
      {"id": "i4", "t": "INT", "text": "I give honest estimates, even when I know they’re not what my manager wants to hear."},
      {"id": "g4", "t": "GRO", "text": "I see a failed project as a useful source of lessons, not just a setback."},
      {"id": "d4", "t": "DAT", "text": "When data contradicts what I expected, I dig in to understand why instead of dismissing it."},
      {"id": "a5", "t": "AMB", "text": "I enjoy problems where nobody yet knows what the right answer looks like."},
      {"id": "o5", "t": "OWN", "r": true, "text": "If something is not in my job description, it usually isn’t my concern."},
      {"id": "c5", "t": "COL", "r": true, "text": "Helping a colleague with their work is a distraction from my own goals."},
      {"id": "h5", "t": "HUM", "r": true, "text": "In a disagreement, my main goal is to win the argument."},
      {"id": "u5", "t": "USR", "r": true, "text": "User complaints are mostly noise that distracts from the real roadmap."},
      {"id": "s4", "t": "SD", "text": "I have never made a mistake at work that I regretted."},
      {"id": "i5", "t": "INT", "r": true, "text": "If a teammate cut corners on a privacy or safety rule, I would keep quiet to avoid conflict."},
      {"id": "g5", "t": "GRO", "r": true, "text": "My abilities are mostly fixed; practice only helps a little."},
      {"id": "d5", "t": "DAT", "r": true, "text": "Running an experiment is usually a waste of time when the answer seems obvious."}
    ],
    "pairs": [["a2", "a4"], ["o1", "o5"], ["c2", "c5"], ["h1", "h2"], ["h3", "i1"], ["u2", "u5"], ["i2", "i5"], ["d1", "d2"]]
  },

  "forced": {
    "title": "Most and least like me",
    "intro": "Each block has four statements. Pick the one that is MOST like you and the one that is LEAST like you. Several will sound good; you are showing what you prioritize when you can’t have everything.",
    "items": [
      {"id": "f1", "options": [
        {"text": "I put the user’s needs ahead of what is easiest to build.", "r": 4},
        {"text": "I’m comfortable starting work before every detail is settled.", "r": 3},
        {"text": "I bring different viewpoints into a decision.", "r": 2},
        {"text": "I like to master one area completely before taking on anything new.", "r": 1}
      ], "note": "Focus on the user is the value Google states first. Mastering one area before anything new is a fine trait, but in this company it reads as rigid and slow to learn, so it is the safest “least”."},
      {"id": "f2", "options": [
        {"text": "I admit quickly when I’m wrong.", "r": 4},
        {"text": "I back my opinions with data.", "r": 3},
        {"text": "I hit my deadlines no matter what.", "r": 2},
        {"text": "I rarely need help from anyone to finish my work.", "r": 1}
      ], "note": "Intellectual humility is a core part of “Googleyness”. Never needing help signals a lone-wolf style, which conflicts with how collaborative the work is."},
      {"id": "f3", "options": [
        {"text": "I raise ethical concerns even when it’s awkward.", "r": 4},
        {"text": "I volunteer for the problems nobody else wants.", "r": 3},
        {"text": "I enjoy mentoring others.", "r": 2},
        {"text": "I keep my head down and focus on my own tasks.", "r": 1}
      ], "note": "Doing the right thing out loud beats everything else here. Keeping your head down sounds diligent but signals low ownership and low courage."},
      {"id": "f4", "options": [
        {"text": "I ask users what they actually need.", "r": 4},
        {"text": "I test my assumptions with experiments.", "r": 3},
        {"text": "I adapt quickly when plans change.", "r": 2},
        {"text": "I trust my experience to tell me what users want.", "r": 1}
      ], "note": "Asking users and testing assumptions are both evidence-first. Relying on your own experience to know what users want is the classic trap Google’s culture pushes against."},
      {"id": "f5", "options": [
        {"text": "I take ownership of outcomes, not just tasks.", "r": 4},
        {"text": "I make sure credit goes to the whole team.", "r": 3},
        {"text": "I seek out critical feedback.", "r": 2},
        {"text": "I prefer clear instructions before I start.", "r": 1}
      ], "note": "Owning the outcome (did it work for users?) rather than the task list is a strong signal. Needing clear instructions first conflicts with comfort in ambiguity."},
      {"id": "f6", "options": [
        {"text": "I protect user privacy, even when it slows a launch.", "r": 4},
        {"text": "I measure whether my work actually made a difference.", "r": 3},
        {"text": "I explain complex problems simply for others.", "r": 2},
        {"text": "I ship fast and fix problems later.", "r": 1}
      ], "note": "Privacy and user trust are non-negotiable. Speed is valued, but “ship now, fix later” is the risky choice when it is set against privacy."},
      {"id": "f7", "options": [
        {"text": "I change my position when the evidence changes.", "r": 4},
        {"text": "I stay calm when things are uncertain.", "r": 3},
        {"text": "I learn new tools on my own time.", "r": 2},
        {"text": "I defend my design choices firmly once I’ve made them.", "r": 1}
      ], "note": "Strong opinions, weakly held. Defending a choice firmly after making it is the opposite of updating on evidence, which is what is being tested."},
      {"id": "f8", "options": [
        {"text": "I include teammates from different backgrounds in decisions.", "r": 4},
        {"text": "I break big, vague goals into concrete next steps.", "r": 3},
        {"text": "I hold myself to high standards of quality.", "r": 2},
        {"text": "I get to the answer faster by working alone.", "r": 1}
      ], "note": "Inclusion is an explicit part of how Google describes Googleyness. Working alone to go faster is the weakest fit."},
      {"id": "f9", "options": [
        {"text": "I speak up when a metric is being gamed.", "r": 4},
        {"text": "I treat failures as data for doing better.", "r": 3},
        {"text": "I go beyond my role to unblock others.", "r": 2},
        {"text": "I avoid projects where I might fail visibly.", "r": 1}
      ], "note": "Integrity about metrics ranks first. Avoiding visible failure is a fixed-mindset signal and the clear “least”."},
      {"id": "f10", "options": [
        {"text": "I start from the user’s problem, not the technology.", "r": 4},
        {"text": "I question my own conclusions before I share them.", "r": 3},
        {"text": "I keep stakeholders updated without being asked.", "r": 2},
        {"text": "I pick the most technically interesting solution.", "r": 1}
      ], "note": "Starting from the user’s problem is the core of user focus. Choosing what is technically interesting over what users need is the misaligned option."},
      {"id": "f11", "options": [
        {"text": "I give honest estimates, even unpopular ones.", "r": 4},
        {"text": "I look for evidence before making big calls.", "r": 3},
        {"text": "I enjoy working on problems with no clear answer.", "r": 2},
        {"text": "I tell leaders what they want to hear to keep things moving.", "r": 1}
      ], "note": "Honesty upward is integrity in practice. Telling leaders what they want to hear is the one option that is clearly against the culture."},
      {"id": "f12", "options": [
        {"text": "I help others succeed, even when it doesn’t show in my reviews.", "r": 4},
        {"text": "I ask for help early when I’m stuck.", "r": 3},
        {"text": "I keep growing my skills outside my comfort zone.", "r": 2},
        {"text": "I like to have the final say on my team’s decisions.", "r": 1}
      ], "note": "Helping others without credit is generosity, which interviewers value highly. Wanting the final say signals ego over consensus."}
    ]
  },

  "sjt": {
    "title": "Workplace scenarios",
    "intro": "Read each situation and pick the action you would be MOST likely to take and the one you would be LEAST likely to take. Read carefully: the differences between options are often small.",
    "items": [
      {"id": "j1", "t": "OWN", "text": "A teammate has missed two deadlines in a row on a piece your work depends on. Your launch is three weeks away.", "options": [
        {"text": "Talk to them privately, ask what’s getting in the way, and agree a plan and a check-in date together.", "r": 4, "why": "Direct, kind, and it fixes the root cause while there is still time."},
        {"text": "Flag the dependency risk at the next team stand-up so everyone knows.", "r": 3, "why": "Being open about risk is good, but doing it before talking to the person can feel like calling them out."},
        {"text": "Quietly do their part yourself in the evenings so the launch stays on track.", "r": 2, "why": "Shows ownership, but hides the problem, burns you out and doesn’t help your teammate."},
        {"text": "Tell your manager the teammate is unreliable and ask for them to be replaced.", "r": 1, "why": "Escalates and labels someone before you understand the situation."}
      ]},
      {"id": "j2", "t": "HUM", "text": "Your manager has picked a database for a new service. You believe another option would handle the expected load much better, and the decision is not final yet.", "options": [
        {"text": "Write a short comparison of both options, with numbers for the expected load, and ask to review it together.", "r": 4, "why": "Disagree with data, respectfully, while the decision can still change."},
        {"text": "Raise your concern at the next team meeting and ask whether others agree.", "r": 3, "why": "Open, but it puts your manager on the spot and swaps evidence for a show of hands."},
        {"text": "Go along with it; your manager probably has context you don’t.", "r": 2, "why": "Respectful, but silence when you have real evidence isn’t helping the team."},
        {"text": "Start building with your preferred database to prove it works better.", "r": 1, "why": "Goes around the decision and wastes effort. It damages trust."}
      ]},
      {"id": "j3", "t": "INT", "text": "You could hit a launch date by copying a production table containing user emails into a test environment. The proper anonymization process would take four extra days.", "options": [
        {"text": "Generate synthetic test data that covers the cases you need, and ask the privacy team whether a lighter review applies.", "r": 4, "why": "Protects users and still looks for a creative way to keep the date."},
        {"text": "Follow the anonymization process and tell stakeholders the launch will slip four days.", "r": 3, "why": "The right call on privacy, with open communication, just less resourceful."},
        {"text": "Ask your manager whether copying the data is acceptable this one time.", "r": 2, "why": "Better than doing it, but asking for an exception to a privacy rule is a red flag."},
        {"text": "Copy the data, finish testing, then delete it straight away.", "r": 1, "why": "Breaks user trust and policy. Deleting it afterwards doesn’t undo the exposure."}
      ]},
      {"id": "j4", "t": "AMB", "text": "Your director asks you to “improve the onboarding experience” within a month. There are no requirements and no metrics.", "options": [
        {"text": "Look at where new users drop off, talk to a few of them, then propose a goal and a plan and check it with your director.", "r": 4, "why": "Turns ambiguity into an evidence-based plan and lines it up with your director early."},
        {"text": "Ask your director to define exactly what “improve” means before you do anything.", "r": 3, "why": "Clarifying is reasonable, but it hands the ambiguity back instead of working through it."},
        {"text": "Start on the improvements you personally think are most needed.", "r": 2, "why": "A bias to action, but without data or alignment you may solve the wrong problem."},
        {"text": "Wait until a product manager writes detailed requirements.", "r": 1, "why": "Passive. A month disappears while you wait."}
      ]},
      {"id": "j5", "t": "COL", "text": "In a leadership review, a peer presents an idea you developed as their own. Your manager didn’t know it was yours.", "options": [
        {"text": "Talk to the peer privately afterwards, say how it landed for you, and agree how to credit shared work from now on.", "r": 4, "why": "Deals with it directly and assumes good intent, without public drama."},
        {"text": "Mention it in your next 1:1 with your manager, sticking to the facts.", "r": 3, "why": "Fair to raise, but going to the manager before the peer skips a step."},
        {"text": "Let it go; what matters is that the idea moves forward.", "r": 2, "why": "Generous, but if it isn’t addressed the pattern can repeat and erode trust."},
        {"text": "Interrupt the meeting to correct the record.", "r": 1, "why": "Embarrasses a colleague in front of leadership and makes it about you."}
      ]},
      {"id": "j6", "t": "INT", "text": "You find that a change you shipped last week has been silently corrupting a small percentage of user records. Nobody else has noticed.", "options": [
        {"text": "Tell your team lead immediately, help roll back or fix it, and write up what happened.", "r": 4, "why": "Transparent, fast, and focused on users. A blameless write-up helps the team learn."},
        {"text": "Post in the team channel that there’s a problem with some records and ask who can help.", "r": 3, "why": "Raises it quickly, but it is vague about your part and about how serious it is."},
        {"text": "Fix the bug first, then mention it once the fix is in.", "r": 2, "why": "Well meant, but records keep breaking while you work alone, and the people affected can’t plan."},
        {"text": "Quietly fix the bug in your next change so nobody needs to know.", "r": 1, "why": "Hides harm to users. Corrupted records stay corrupted and trust is gone if it comes out."}
      ]},
      {"id": "j7", "t": "USR", "text": "Two days before launch, user testing shows most people can’t find the main feature. Fixing the navigation properly would delay launch by a week.", "options": [
        {"text": "Share the findings with the PM and propose options: delay a week, or ship a quick interim fix now with a proper fix right after.", "r": 4, "why": "Puts users first and gives decision-makers options instead of an ultimatum."},
        {"text": "Recommend delaying the launch by a week to fix it properly.", "r": 3, "why": "User-focused, but only one option when a middle path may exist."},
        {"text": "Launch on time and fix it in the next release.", "r": 2, "why": "Keeps the date, but knowingly ships something most users can’t use."},
        {"text": "Set the results aside; the test sample was small.", "r": 1, "why": "Ignores evidence because it is inconvenient."}
      ]},
      {"id": "j8", "t": "COL", "text": "A new teammate never speaks in design reviews. In a 1:1 you learned they have strong ideas.", "options": [
        {"text": "Before the next review, ask if they’d like to present one of their ideas, and offer to help them prepare.", "r": 4, "why": "Builds their confidence and gives them a voice on their own terms."},
        {"text": "Suggest the team gathers written comments before each review so everyone can contribute.", "r": 3, "why": "A good inclusive change to the process, but less direct support for this person."},
        {"text": "Call on them by name in the middle of the next review.", "r": 2, "why": "Well meant, but putting someone on the spot can backfire."},
        {"text": "Present their ideas yourself so they get heard.", "r": 1, "why": "Speaks for them and takes away their voice, even if you credit them."}
      ]},
      {"id": "j9", "t": "DAT", "text": "Your team lead is sure a redesign will increase sign-ups. After two weeks, an A/B test shows no improvement.", "options": [
        {"text": "Check the test for problems (sample size, tracking), then share the results and what they suggest with your lead.", "r": 4, "why": "Rigorous and honest. It makes sure the data is right before acting on it."},
        {"text": "Present the results to your lead and recommend not shipping.", "r": 3, "why": "Data-driven, but skips checking whether the test itself was sound."},
        {"text": "Extend the test two more weeks before discussing it.", "r": 2, "why": "Sometimes right, but it can be a way of avoiding an awkward conversation."},
        {"text": "Ship the redesign anyway; your lead knows the users.", "r": 1, "why": "Lets seniority override evidence."}
      ]},
      {"id": "j10", "t": "GRO", "text": "In your performance review, your manager says your design docs are hard to follow. You don’t agree.", "options": [
        {"text": "Ask for specific examples, and ask a couple of peers for their honest view too.", "r": 4, "why": "Curious rather than defensive. More data before you decide."},
        {"text": "Rewrite your most recent doc and ask your manager whether it is clearer.", "r": 3, "why": "Action-oriented, but without examples you may fix the wrong thing."},
        {"text": "Accept the feedback and move on.", "r": 2, "why": "Not defensive, but nothing changes if you don’t understand it."},
        {"text": "Explain why you think your docs are already clear.", "r": 1, "why": "Defensive. It closes the door on feedback."}
      ]},
      {"id": "j11", "t": "INT", "text": "Your team’s goal is to reduce the number of support tickets. A teammate suggests making the “Contact support” button harder to find.", "options": [
        {"text": "Say it would hurt users and hide real problems, and suggest analysing the top causes of tickets instead.", "r": 4, "why": "Speaks up and offers a better, user-first alternative."},
        {"text": "Raise it privately with your manager.", "r": 3, "why": "Flags the issue, but misses the chance to redirect the team yourself."},
        {"text": "Stay quiet, but don’t help build it.", "r": 2, "why": "Avoids taking part, but silence lets a harmful idea go ahead."},
        {"text": "Go along with it; it’s a team decision.", "r": 1, "why": "Gaming a metric at users’ expense is a clear integrity failure."}
      ]},
      {"id": "j12", "t": "OWN", "text": "Two senior stakeholders each ask you to make their project your top priority this week. You can’t finish both.", "options": [
        {"text": "Explain the conflict to both, lay out the trade-offs, and ask them (or your manager) to agree a priority.", "r": 4, "why": "Open, and it puts the decision with the people who own the priorities."},
        {"text": "Ask your manager to decide.", "r": 3, "why": "Reasonable, but you are best placed to explain the trade-offs."},
        {"text": "Work late to finish both.", "r": 2, "why": "Committed, but it can’t last, quality suffers, and it hides a planning problem."},
        {"text": "Pick the one you think matters more and tell the other stakeholder theirs will be late.", "r": 1, "why": "Makes a call that isn’t only yours, and leaves one stakeholder blindsided."}
      ]},
      {"id": "j13", "t": "HUM", "text": "In your design review, a junior engineer points out a flaw in your approach. They’re right, and fixing it means reworking a week of your work.", "options": [
        {"text": "Thank them in the meeting, acknowledge the flaw and plan the rework.", "r": 4, "why": "Rewards people for speaking up and puts the work ahead of ego."},
        {"text": "Ask the group to discuss whether the rework is worth it.", "r": 3, "why": "Fair if the cost is high, but it can look like dodging the point."},
        {"text": "Acknowledge it, but argue it is minor enough to ship as it is.", "r": 2, "why": "Rationalizes a known flaw to protect your work."},
        {"text": "Thank them, say you’ll look at it later, and quietly work around it.", "r": 1, "why": "Dismissive, and it discourages junior engineers from speaking up."}
      ]},
      {"id": "j14", "t": "USR", "text": "A large customer threatens to leave unless you add a feature that would let them see other users’ activity data.", "options": [
        {"text": "Decline, explain the privacy concern, and dig into the need behind the request to find a safe alternative.", "r": 4, "why": "Protects every user’s trust and still takes the customer seriously."},
        {"text": "Escalate to leadership to decide.", "r": 3, "why": "Appropriate for a big account, but bring a recommendation, not just the problem."},
        {"text": "Build a limited version that shows only aggregated data, without involving the privacy team.", "r": 2, "why": "Resourceful, but privacy decisions need review even when you think you have it covered."},
        {"text": "Build it; keeping a big customer matters to the business.", "r": 1, "why": "Revenue over user trust is the clearest misalignment."}
      ]}
    ]
  }
};
