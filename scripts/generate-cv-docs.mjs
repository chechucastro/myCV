/**
 * Generate mini CV DOCX files (EN/ES/FR) from locale JSON.
 * Usage: node scripts/generate-cv-docs.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  AlignmentType,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  TextRun,
  BorderStyle,
} from 'docx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const docsDir = path.join(root, 'public', 'docs')

const CONTACT = {
  name: 'Chechu Castro',
  phone: '+34663791048',
  email: 'chechu@digitatis.com',
  location: {
    en: 'A Guarda, Spain',
    es: 'A Guarda, España',
    fr: 'A Guarda, Espagne',
  },
  linkedin: 'https://www.linkedin.com/in/chechucastro',
  site: 'https://chechucastro.com',
  title: {
    en: 'Senior UI Frontend Developer — VueJS',
    es: 'Senior UI Frontend Developer — VueJS',
    fr: 'Senior UI Frontend Developer — VueJS',
  },
  stack: 'VueJS • TypeScript • TailwindCSS • PrimeVue',
}

const LABELS = {
  en: {
    linkedin: 'LinkedIn Profile',
    digitalCv: 'My digital CV:',
    profile: 'Professional Profile',
    competencies: 'Core Competencies:',
    editors: 'Editors:',
    career: 'Career Summary',
    remote: 'Remote',
    present: 'Present',
    earlier: 'Earlier Career (2007–2016)',
    earlierVisit: 'Visit my digital CV:',
    earlierMore: 'for more experiences.',
    earlierRoles:
      'Front-End and leadership roles with Pixmania, L’Oréal, Accor Hotels, Mazarine Digital, and Bouygues Immobilier.',
    earlierLead:
      'Directed a team of 7 developers as Scrum Master / Front-End Lead, boosting sprint velocity by 30% through improved task delegation and workflow optimization.',
    projects: 'Personal Projects:',
    languages: 'Languages',
    languageList:
      'Spanish (native), Galician (native), English (fluent), French (professional), Portuguese (professional), Italian (conversational)',
  },
  es: {
    linkedin: 'Perfil de LinkedIn',
    digitalCv: 'Mi CV digital:',
    profile: 'Perfil profesional',
    competencies: 'Competencias principales:',
    editors: 'Editores:',
    career: 'Resumen profesional',
    remote: 'Remoto',
    present: 'Actual',
    earlier: 'Carrera anterior (2007–2016)',
    earlierVisit: 'Visita mi CV digital:',
    earlierMore: 'para más experiencias.',
    earlierRoles:
      'Roles front-end y de liderazgo en Pixmania, L’Oréal, Accor Hotels, Mazarine Digital y Bouygues Immobilier.',
    earlierLead:
      'Dirigí un equipo de 7 desarrolladores como Scrum Master / Front-End Lead, aumentando la velocidad de sprint un 30% mediante mejor delegación y flujo de trabajo.',
    projects: 'Proyectos personales:',
    languages: 'Idiomas',
    languageList:
      'Español (nativo), Gallego (nativo), Inglés (fluido), Francés (profesional), Portugués (profesional), Italiano (conversacional)',
  },
  fr: {
    linkedin: 'Profil LinkedIn',
    digitalCv: 'Mon CV digital :',
    profile: 'Profil professionnel',
    competencies: 'Compétences principales :',
    editors: 'Éditeurs :',
    career: 'Résumé de carrière',
    remote: 'Remote',
    present: 'Actuel',
    earlier: 'Carrière antérieure (2007–2016)',
    earlierVisit: 'Visitez mon CV digital :',
    earlierMore: 'pour plus d’expériences.',
    earlierRoles:
      'Rôles front-end et de leadership chez Pixmania, L’Oréal, Accor Hotels, Mazarine Digital et Bouygues Immobilier.',
    earlierLead:
      'Direction d’une équipe de 7 développeurs en tant que Scrum Master / Front-End Lead, augmentant la vélocité des sprints de 30% grâce à une meilleure délégation et organisation.',
    projects: 'Projets personnels :',
    languages: 'Langues',
    languageList:
      'Espagnol (natif), Galicien (natif), Anglais (courant), Français (professionnel), Portugais (professionnel), Italien (conversationnel)',
  },
}

const CAREER_KEYS = [
  'ebiquity',
  'repsol',
  'career-break',
  'fairlyne',
  'prada-group',
  'der-gruene-punkt',
  'infopro-digital',
  'saint-gobain',
]

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
}

const formatMonthYear = (iso, lang) => {
  if (!iso) return ''
  const [y, m] = iso.split('-').map(Number)
  return `${MONTHS[lang][m - 1]} ${y}`
}

const formatRange = (start, end, lang, presentLabel) => {
  const startLabel = formatMonthYear(start, lang)
  const endLabel = end ? formatMonthYear(end, lang) : presentLabel
  return `${startLabel} – ${endLabel}`
}

const heading = (text) =>
  new Paragraph({
    spacing: { before: 220, after: 80 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 22,
        color: '4C1D95',
        font: 'Calibri',
      }),
    ],
  })

const body = (text, opts = {}) =>
  new Paragraph({
    spacing: { after: 60 },
    children: [
      new TextRun({
        text,
        size: 20,
        font: 'Calibri',
        ...opts,
      }),
    ],
  })

const bullet = (text) =>
  new Paragraph({
    spacing: { after: 40 },
    indent: { left: 180 },
    children: [
      new TextRun({
        text: `• ${text}`,
        size: 19,
        font: 'Calibri',
      }),
    ],
  })

const thinRule = () =>
  new Paragraph({
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: 'C4B5FD', space: 1 },
    },
    spacing: { after: 120 },
    children: [],
  })

const buildDoc = (lang, locale) => {
  const labels = LABELS[lang]
  const profile = locale.articles.profile.body.replace(/\n+/g, ' ').trim()
  const competencies = locale.articles.coreCompetencies.body
  const editors = locale.articles.editorsIDE.body
  const companies = locale.articles.employment.companies
  const clima = locale.articles.personalProjects.items.find((p) =>
    String(p.title).toLowerCase().includes('clima'),
  )

  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: CONTACT.name,
          bold: true,
          size: 36,
          font: 'Calibri',
          color: '111827',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: `${CONTACT.location[lang]}  ·  ${CONTACT.phone}  ·  ${CONTACT.email}`,
          size: 18,
          font: 'Calibri',
          color: '4B5563',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new ExternalHyperlink({
          children: [
            new TextRun({
              text: labels.linkedin,
              style: 'Hyperlink',
              size: 18,
              font: 'Calibri',
              color: '4C1D95',
            }),
          ],
          link: CONTACT.linkedin,
        }),
        new TextRun({ text: '  ·  ', size: 18, font: 'Calibri', color: '4B5563' }),
        new TextRun({ text: `${labels.digitalCv} `, size: 18, font: 'Calibri', color: '4B5563' }),
        new ExternalHyperlink({
          children: [
            new TextRun({
              text: CONTACT.site,
              style: 'Hyperlink',
              size: 18,
              font: 'Calibri',
              color: '4C1D95',
            }),
          ],
          link: CONTACT.site,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 80, after: 40 },
      children: [
        new TextRun({
          text: CONTACT.title[lang],
          bold: true,
          size: 24,
          font: 'Calibri',
          color: '111827',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: CONTACT.stack,
          size: 19,
          font: 'Calibri',
          color: '6B7280',
        }),
      ],
    }),
    thinRule(),
    heading(labels.profile),
    body(profile),
    heading(labels.competencies),
    body(competencies),
    heading(labels.editors),
    body(editors),
    heading(labels.career),
  ]

  for (const key of CAREER_KEYS) {
    const company = companies[key]
    if (!company?.positions?.[0]) continue
    const pos = company.positions[0]
    const remoteSuffix =
      pos.workType === 'remote' ? ` (${labels.remote})` : ''
    const city = pos.city ? ` – ${pos.city}` : ''
    const header = `${company.name}${city}${remoteSuffix}`
    const dates = formatRange(pos.startDate, pos.endDate, lang, labels.present)

    children.push(
      new Paragraph({
        spacing: { before: 140, after: 20 },
        children: [
          new TextRun({
            text: header,
            bold: true,
            size: 20,
            font: 'Calibri',
          }),
        ],
      }),
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: `${pos.position}  |  ${dates}`,
            italics: true,
            size: 19,
            font: 'Calibri',
            color: '4B5563',
          }),
        ],
      }),
    )

    for (const line of pos.description || []) {
      children.push(bullet(line))
    }
  }

  children.push(
    new Paragraph({
      spacing: { before: 140, after: 40 },
      children: [
        new TextRun({
          text: labels.earlier,
          bold: true,
          size: 20,
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({ text: `${labels.earlierVisit} `, size: 19, font: 'Calibri' }),
        new ExternalHyperlink({
          children: [
            new TextRun({
              text: CONTACT.site,
              style: 'Hyperlink',
              size: 19,
              font: 'Calibri',
              color: '4C1D95',
            }),
          ],
          link: CONTACT.site,
        }),
        new TextRun({ text: ` ${labels.earlierMore}`, size: 19, font: 'Calibri' }),
      ],
    }),
    bullet(labels.earlierRoles),
    bullet(labels.earlierLead),
  )

  if (clima) {
    children.push(
      heading(labels.projects),
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: `${clima.title} — Feb 2026 – Mar 2026`,
            bold: true,
            size: 20,
            font: 'Calibri',
          }),
        ],
      }),
      body(clima.description),
      body(`${lang === 'es' ? 'Stack' : lang === 'fr' ? 'Stack' : 'Tech Stack'}: ${clima.techStack}`, {
        color: '4B5563',
      }),
    )
  }

  children.push(heading(labels.languages), body(labels.languageList))

  return new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 567, right: 567, bottom: 567, left: 567 },
          },
        },
        children,
      },
    ],
  })
}

const main = async () => {
  fs.mkdirSync(docsDir, { recursive: true })

  for (const lang of ['en', 'es', 'fr']) {
    const locale = JSON.parse(
      fs.readFileSync(path.join(root, 'src', 'locales', `${lang}.json`), 'utf8'),
    )
    const doc = buildDoc(lang, locale)
    const buffer = await Packer.toBuffer(doc)
    const out = path.join(docsDir, `Chechu-Castro-CV-${lang.toUpperCase()}-last-mini.docx`)
    fs.writeFileSync(out, buffer)
    console.log('Wrote', out)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
