'use client'

import { useState } from 'react'
import styles from './page.module.css'

/* ═══════════════════════════════════════
   DATA
   ═══════════════════════════════════════ */

const GUIDE_SECTIONS = [
  {
    id: 'mode', color: 'var(--text-secondary)',
    question: 'What are you making?',
    description: 'This determines everything. A one-off and a series are completely different workflows.',
    options: [
      { label: 'Quick', examples: 'A 30s reel · A trailer · An ad · A social clip · A one-off experiment', desc: 'One session, one output. Fast. No world bible.' },
      { label: 'Build', examples: 'A series · A feature · A universe with multiple outputs', desc: 'First session builds the world. Then you come back and make things from it.' },
    ],
  },
  {
    id: 'taste', color: 'var(--exploration)',
    question: "What's the creative energy?",
    description: 'Pick a taste archetype. This inflects every suggestion downstream — how far to push, what to keep safe, what to break.',
    options: [
      { label: 'Controlled Weird', desc: 'Polished execution, one element deliberately wrong' },
      { label: 'Warm Uncanny', desc: 'Tenderness with something slightly off' },
      { label: 'Trash Premium', desc: 'High production value on deliberately low-brow content' },
      { label: 'Sacred Corrupt', desc: 'Beauty overtaken by something darker' },
      { label: 'Raw Clean', desc: 'Minimal, stripped back, extreme clarity' },
      { label: 'Fever Dream', desc: 'Logic breaks, visual language shifts' },
    ],
    note: 'Or say "none of these" and describe what you\'re feeling. New archetypes emerge from use.',
  },
  {
    id: 'entry', color: 'var(--exploration)',
    question: 'What do you have to start with?',
    description: "You don't have to start with a story. Start wherever you are. The system fills in the gaps as you go.",
    options: [
      { label: 'A brief or assignment', desc: '"Client wants a 30s spot for dental practices"' },
      { label: 'A premise or idea', desc: '"What if the tooth fairy ran a black market?"' },
      { label: 'A visual or image', desc: '"I found this image and want to build a world around it"' },
      { label: 'A sound or track', desc: '"This Gregorian chant x industrial beat — what\'s the film?"' },
      { label: 'A feeling or mood', desc: '"Something that feels like 3am nostalgia"' },
      { label: 'A constraint', desc: '"I can only use one location and no dialogue"' },
      { label: 'A collision already', desc: '"Renaissance oil painting meets war documentary"' },
      { label: 'Nothing yet', desc: '"Surprise me" → provocation mode throws things at you' },
    ],
  },
  {
    id: 'collision1', color: 'var(--mixer)',
    question: 'What IS this thing?',
    subtitle: 'Collision 1 — World / Concept',
    description: 'The premise as friction between two worlds. This is the core tension that drives everything — story, conflict, theme.',
    examples: [
      '"Renaissance\'s greatest legacy was engineering" → beauty vs. industrial war machine',
      '"Tooth fairy but she\'s running a real operation" → childhood magic vs. underground economy',
      '"K-pop trainee system but for AI-generated idols" → manufactured perfection vs. uncanny valley',
    ],
  },
  {
    id: 'gate1', color: 'var(--gate)', isGate: true,
    question: 'Before we move on —',
    description: "Here are 3 directions this world could go. Don't pick yet. React to each one — what pulls you, what repels you? We're not rushing.",
  },
  {
    id: 'story', color: 'var(--storycrafter)',
    question: 'How do we get into this world?',
    subtitle: 'Build mode: Story angles + Characters · Quick mode: Light script',
    description: 'In Build mode, we explore multiple ways into the world before committing. In Quick mode, this is lighter — a beat-level script, maybe 5 lines.',
    examples: [
      'Build: "3 angles — Leonardo\'s POV vs. a rival engineer vs. the city itself as character"',
      'Build: "Characters — what does Leonardo WANT? What does he NEED? What\'s his wound?"',
      'Quick: "Beat 1: wide shot, the workshop. Beat 2: hands assembling. Beat 3: the reveal."',
    ],
  },
  {
    id: 'gate2', color: 'var(--gate)', isGate: true,
    question: 'Which angle? Which perspective?',
    description: 'Build mode has two gates here — one for story angle, one for character/perspective. Quick mode just approves the beat-level script.',
  },
  {
    id: 'collision2', color: 'var(--mixer)',
    question: 'What does it LOOK and FEEL like?',
    subtitle: 'Collision 2 — Aesthetic',
    description: 'The visual and sonic identity. Flows from Collision 1 but is its own creative decision. This gets resolved across 6 production layers.',
    examples: [
      '"Renaissance oil painting x war documentary" → beauty in the framing, brutality in the content',
      '"Pixar lighting x body horror" → warm, inviting... but something\'s wrong',
      '"Gregorian chant x industrial percussion" → sacred meets mechanical',
    ],
    layers: [
      { name: 'Frame', desc: 'How you shoot it — lens, angle, distance' },
      { name: 'Palette', desc: 'Color and light — warm? cold? high contrast?' },
      { name: 'Surface', desc: 'Texture — grain, medium, format, finish' },
      { name: 'Motion', desc: 'Camera movement — static? handheld? sweeping?' },
      { name: 'World', desc: 'Production design — era, environment, props' },
      { name: 'Sound', desc: 'Music, ambient, silence, rhythm' },
    ],
    layerNote: 'Each layer leans toward one side of the collision, the other, or becomes the bridge. Leave some undefined — gaps are where AI surprises you.',
  },
  {
    id: 'gate3', color: 'var(--gate)', isGate: true,
    question: 'Is this the look?',
    description: "We've resolved the aesthetic collision across the layers. Does this feel right? Or should we push one layer further?",
  },
  {
    id: 'bible', color: 'var(--bible)', isBible: true,
    question: 'Build mode stops here.',
    subtitle: 'World Bible → PROJECTNAME.md',
    description: 'Everything we\'ve decided gets saved as a portable file. Drop it into any future session and Claude has full context — no re-explaining.',
    contents: [
      'World collision (the core tension)', 'Aesthetic collision (the look and feel)',
      'Taste archetype in use', 'Characters (want / need / wound)',
      'Factions and forces', 'Rules of the world', 'Tone and boundaries', "What's off limits",
    ],
  },
  {
    id: 'production', color: 'var(--production)',
    question: 'Quick mode keeps going. What do we need to make?',
    description: 'Shot list, prompts, generation. Each step has its own gate.',
    steps: [
      { label: 'Shot List', desc: 'The production plan. In quick mode, this IS the storyboard.', gate: 'Approved before prompts' },
      { label: 'Prompts', desc: 'Generation-ready. One per shot. Subject + action + environment + lighting + camera + style.', gate: 'Mid-batch checkpoint — is this still the thing?' },
      { label: 'Generate', desc: '→ Midjourney / Sora / Runway / whatever\'s best for this shot', gate: 'Post-batch review — what surprised you? What worked? What should we break?' },
    ],
  },
  {
    id: 'ondemand', color: 'var(--bible)', isBible: true,
    question: 'Build mode: come back anytime.',
    subtitle: 'Drop PROJECTNAME.md → "What do you need?"',
    description: 'The world bible is the source of truth. Point any tool at it.',
    tools: [
      { label: 'Script', desc: '"Write episode 3" → Storycrafter' },
      { label: 'Shot List', desc: '"I need to shoot the battle scene" → Production' },
      { label: 'Storyboard', desc: '"Visual plan for the opening" → Production' },
      { label: 'Prompts', desc: '"Generation-ready for these 5 shots" → Production' },
      { label: 'Trailer', desc: '"Cut a 60s trailer" → Quick mode from bible' },
      { label: 'Social Clip', desc: '"Pull a reel moment" → Quick mode from bible' },
    ],
  },
]

const QUICK_STEPS = [
  { label: 'Taste', sub: 'Which mode are we in?', pillar: 'exploration' },
  { label: 'What do you have?', sub: 'Brief / idea / visual / sound / feeling / constraint / nothing', pillar: 'exploration' },
  { label: 'Collision 1', sub: 'World / Concept — what IS this?', pillar: 'mixer' },
  { label: 'GATE 1', sub: 'World collision locked', type: 'gate' },
  { label: 'Collision 2', sub: 'Aesthetic — what does it LOOK like?', pillar: 'mixer' },
  { label: 'GATE 2', sub: 'Aesthetic collision locked', type: 'gate' },
  { label: 'Script', sub: 'Light — beat-level descriptions', pillar: 'storycrafter' },
  { label: 'GATE 3', sub: 'Script approved', type: 'gate' },
  { label: 'Shot List', sub: '= the storyboard for quick mode', pillar: 'production' },
  { label: 'GATE 4', sub: 'Shot list approved', type: 'gate' },
  { label: 'Prompts', sub: 'Generation-ready, per shot', pillar: 'production' },
  { label: 'GATE 5', sub: 'Mid-batch checkpoint', type: 'gate' },
  { label: 'GATE 6', sub: 'Post-batch review — what worked?', type: 'gate' },
  { label: 'Generate', sub: '→ MJ / Sora / Runway', type: 'output' },
]

const BUILD_STEPS = [
  { label: 'Taste', sub: 'Which mode are we in?', pillar: 'exploration' },
  { label: 'What do you have?', sub: 'Brief / idea / visual / sound / feeling / constraint / nothing', pillar: 'exploration' },
  { label: 'Collision 1', sub: 'World / Concept — what IS this?', pillar: 'mixer' },
  { label: 'GATE 1', sub: 'World collision locked', type: 'gate' },
  { label: 'Story Angles', sub: '3+ ways into this world', pillar: 'storycrafter' },
  { label: 'GATE 2', sub: 'Angle chosen — react before committing', type: 'gate' },
  { label: 'Characters', sub: 'Want / Need / Wound — who & why', pillar: 'storycrafter' },
  { label: 'GATE 3', sub: 'Perspective confirmed', type: 'gate' },
  { label: 'Collision 2', sub: 'Aesthetic — what does it LOOK like?', pillar: 'mixer' },
  { label: 'GATE 4', sub: 'Aesthetic collision locked', type: 'gate' },
  { label: 'World Bible', sub: 'OUTPUT: PROJECTNAME.md', type: 'bible' },
  { label: 'STOP', sub: 'World is built. Session ends.', type: 'gate' },
]

const DEMAND_TOOLS = [
  { label: 'Script', desc: 'Episode, scene, sequence', pillar: 'storycrafter' },
  { label: 'Shot List', desc: 'For any scene', pillar: 'production' },
  { label: 'Storyboard', desc: 'Visual planning', pillar: 'production' },
  { label: 'Prompts', desc: 'Generation-ready', pillar: 'production' },
  { label: 'Trailer', desc: 'Quick mode from bible', pillar: 'production' },
  { label: 'Social Clip', desc: 'Quick mode from bible', pillar: 'production' },
]

const PILLAR_COLORS = {
  exploration: 'var(--exploration)',
  storycrafter: 'var(--storycrafter)',
  mixer: 'var(--mixer)',
  production: 'var(--production)',
}

const LEGEND = [
  { color: 'var(--exploration)', label: 'Exploration' },
  { color: 'var(--mixer)', label: 'Mixer' },
  { color: 'var(--storycrafter)', label: 'Storycrafter' },
  { color: 'var(--production)', label: 'Production' },
  { color: 'var(--gate)', label: 'Hard Gate' },
  { color: 'var(--bible)', label: 'World Bible' },
]

/* ═══════════════════════════════════════
   COMPONENTS
   ═══════════════════════════════════════ */

function GuideSection({ section, isExpanded, onToggle }) {
  const isGate = section.isGate
  const isBible = section.isBible
  const baseColor = isGate ? 'var(--gate)' : isBible ? 'var(--bible)' : section.color

  return (
    <div className={styles.sectionWrapper}>
      <div className={styles.connector} style={{ background: baseColor, opacity: 0.2 }} />
      <button
        onClick={() => onToggle(section.id)}
        className={`${styles.sectionButton} ${isGate ? styles.gateButton : ''} ${isExpanded ? styles.expanded : ''}`}
        style={{ '--accent': baseColor }}
      >
        <div className={styles.sectionHeader}>
          <div
            className={`${styles.dot} ${isGate ? styles.dotSmall : ''}`}
            style={{ background: baseColor, boxShadow: isExpanded ? `0 0 16px ${baseColor}` : 'none' }}
          />
          <div className={styles.sectionContent}>
            {section.subtitle && (
              <div className={styles.subtitle} style={{ color: baseColor }}>{section.subtitle}</div>
            )}
            <div className={`${styles.question} ${isGate ? styles.questionGate : ''}`} style={isGate || isBible ? { color: baseColor } : {}}>
              {section.question}
            </div>
            <div className={styles.description}>{section.description}</div>
          </div>
          {!isGate && (
            <div className={`${styles.expandIcon} ${isExpanded ? styles.expandIconOpen : ''}`}>+</div>
          )}
        </div>
      </button>

      {isExpanded && !isGate && (
        <div className={styles.expandedContent} style={{ '--accent': baseColor }}>
          {section.options && (
            <div className={styles.optionsList}>
              {section.options.map((opt, i) => (
                <div key={i} className={styles.optionCard} style={{ borderLeftColor: baseColor }}>
                  <div className={styles.optionHeader}>
                    <span className={styles.optionLabel} style={{ color: baseColor }}>{opt.label}</span>
                    {opt.desc && <span className={styles.optionDesc}>{opt.desc}</span>}
                  </div>
                  {opt.examples && <div className={styles.optionExamples}>{opt.examples}</div>}
                </div>
              ))}
              {section.note && <div className={styles.note}>{section.note}</div>}
            </div>
          )}

          {section.examples && (
            <div className={styles.optionsList}>
              {section.examples.map((ex, i) => (
                <div key={i} className={styles.exampleCard} style={{ borderLeftColor: baseColor }}>{ex}</div>
              ))}
            </div>
          )}

          {section.layers && (
            <div className={styles.layersSection}>
              <div className={styles.layersLabel}>Resolved across 6 layers</div>
              <div className={styles.layersGrid}>
                {section.layers.map((l, i) => (
                  <div key={i} className={styles.layerCard}>
                    <div className={styles.layerName}>{l.name}</div>
                    <div className={styles.layerDesc}>{l.desc}</div>
                  </div>
                ))}
              </div>
              {section.layerNote && <div className={styles.note}>{section.layerNote}</div>}
            </div>
          )}

          {section.contents && (
            <div className={styles.contentsGrid}>
              {section.contents.map((item, i) => (
                <div key={i} className={styles.contentTag}>{item}</div>
              ))}
            </div>
          )}

          {section.steps && (
            <div className={styles.optionsList}>
              {section.steps.map((step, i) => (
                <div key={i} className={styles.stepCard}>
                  <div className={styles.stepLabel}>{step.label}</div>
                  <div className={styles.stepDesc}>{step.desc}</div>
                  <div className={styles.stepGate}>⏸ {step.gate}</div>
                </div>
              ))}
            </div>
          )}

          {section.tools && (
            <div className={styles.optionsList}>
              {section.tools.map((tool, i) => (
                <div key={i} className={styles.toolRow} style={{ borderLeftColor: 'var(--bible)' }}>
                  <span className={styles.toolLabel}>{tool.label}</span>
                  <span className={styles.toolDesc}>{tool.desc}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function PipelineNode({ step, isLast }) {
  const isGate = step.type === 'gate'
  const isBible = step.type === 'bible'
  const isOutput = step.type === 'output'
  const color = isGate ? 'var(--gate)' : isBible ? 'var(--bible)' : isOutput ? 'var(--text)' : PILLAR_COLORS[step.pillar] || 'var(--text-secondary)'

  return (
    <div className={styles.pipelineNodeWrapper}>
      <div className={`${styles.pipelineNode} ${isGate ? styles.pipelineGate : ''}`} style={{ '--accent': color }}>
        <div className={styles.pipelineLabel} style={{ color }}>{step.label}</div>
        <div className={styles.pipelineSub}>{step.sub}</div>
      </div>
      {!isLast && <div className={styles.pipelineConnector} style={{ background: isGate ? 'var(--gate)' : 'var(--border)', opacity: isGate ? 0.3 : 1 }} />}
    </div>
  )
}

/* ═══════════════════════════════════════
   MAIN
   ═══════════════════════════════════════ */

export default function Home() {
  const [tab, setTab] = useState('guide')
  const [expanded, setExpanded] = useState(new Set(['mode']))

  const toggle = (id) => {
    setExpanded(prev => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }
  const expandAll = () => setExpanded(new Set(GUIDE_SECTIONS.filter(s => !s.isGate).map(s => s.id)))
  const collapseAll = () => setExpanded(new Set())

  const tabs = [
    { id: 'guide', label: 'How It Works' },
    { id: 'quick', label: 'Quick Pipeline' },
    { id: 'build', label: 'Build Pipeline' },
  ]

  return (
    <div className={styles.app}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.logoArea}>
            <div className={styles.logo}>◆</div>
            <div>
              <h1 className={styles.title}>Creative OS</h1>
              <span className={styles.tagline}>System Architecture</span>
            </div>
          </div>
          {tab === 'guide' && (
            <div className={styles.headerActions}>
              <button onClick={expandAll} className={styles.headerBtn}>Expand all</button>
              <button onClick={collapseAll} className={styles.headerBtn}>Collapse</button>
            </div>
          )}
        </div>

        <div className={styles.tabRow}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
            >{t.label}</button>
          ))}
        </div>

        <div className={styles.legend}>
          {LEGEND.map((item, i) => (
            <div key={i} className={styles.legendItem}>
              <div className={styles.legendDot} style={{ background: item.color }} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </header>

      {/* Content */}
      <main className={styles.main}>

        {/* HOW IT WORKS */}
        {tab === 'guide' && (
          <>
            <div className={styles.guideList}>
              {GUIDE_SECTIONS.map(s => (
                <GuideSection key={s.id} section={s} isExpanded={expanded.has(s.id)} onToggle={toggle} />
              ))}
            </div>
            <div className={styles.footer}>
              <p className={styles.footerMain}>The whole system runs on two collisions and a set of gates.</p>
              <p className={styles.footerSub}>Collision 1 defines the world. Collision 2 defines the look. Everything else is craft — resolving those two decisions into something you can generate. Gates make sure we don't rush past the interesting part.</p>
            </div>
          </>
        )}

        {/* QUICK PIPELINE */}
        {tab === 'quick' && (
          <>
            <div className={styles.pipelineHeader}>
              <h2>Quick Mode</h2>
              <p>Ad, short, reel, trailer, one-off. One session, one output. No world bible. Script is light (beat-level). Shot list IS the storyboard. 6 gates.</p>
            </div>
            <div className={styles.pipeline}>
              {QUICK_STEPS.map((step, i) => (
                <PipelineNode key={i} step={step} isLast={i === QUICK_STEPS.length - 1} />
              ))}
            </div>
          </>
        )}

        {/* BUILD PIPELINE */}
        {tab === 'build' && (
          <>
            <div className={styles.pipelineHeader}>
              <h2>Build Mode</h2>
              <p>Series, feature, world. First session builds the world bible and STOPS. Every session after: drop the world bible, call any tool on demand.</p>
            </div>

            <div className={styles.pipelineSectionLabel}>First Session — Build the World</div>
            <div className={styles.pipeline}>
              {BUILD_STEPS.map((step, i) => (
                <PipelineNode key={i} step={step} isLast={i === BUILD_STEPS.length - 1} />
              ))}
            </div>

            <div className={styles.divider} />

            <div className={styles.pipelineSectionLabel}>Every Session After — Drop PROJECTNAME.md → "What do you need?"</div>

            <div className={styles.onDemandSection}>
              <div className={styles.routingCheck}>
                <div className={styles.routingLabel}>SKILL.md routing check</div>
                <div className={styles.routingQuestion}>Is there a world bible in context?</div>
                <div className={styles.routingYes}>→ Yes: Skip world-building. Ask "What do you need?"</div>
                <div className={styles.routingNo}>→ No: Ask "Quick or Build?" Route accordingly.</div>
              </div>

              <div className={styles.bibleConnector} />

              <div className={styles.bibleNode}>
                <div className={styles.bibleTitle}>PROJECTNAME.md</div>
                <div className={styles.bibleContents}>World collision · Aesthetic collision · Taste archetype · Characters · Factions · Rules · Tone · Boundaries</div>
              </div>

              <div className={styles.bibleConnector} />

              <div className={styles.toolGrid}>
                {DEMAND_TOOLS.map((tool, i) => (
                  <div key={i} className={styles.demandTool} style={{ '--accent': PILLAR_COLORS[tool.pillar] }}>
                    <div className={styles.demandLabel}>{tool.label}</div>
                    <div className={styles.demandDesc}>{tool.desc}</div>
                  </div>
                ))}
              </div>

              <div className={styles.onDemandNote}>
                Each tool call runs its own mini-pipeline with relevant gates. The world bible provides all context — no re-establishing. A trailer or social clip runs Quick Mode but pulls from the world bible.
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
