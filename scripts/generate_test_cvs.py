#!/usr/bin/env python3
"""
Génère 5 CV fictifs + 5 lettres de motivation en PDF pour tester la robustesse
du workflow RH. Profils variés: du junior au senior, du parfait candidat au cas pathologique.
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_JUSTIFY

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "test-data")
os.makedirs(OUT_DIR, exist_ok=True)

styles = getSampleStyleSheet()
style_title = ParagraphStyle('CVTitle', parent=styles['Title'], fontSize=18, spaceAfter=12)
style_h2 = ParagraphStyle('CVH2', parent=styles['Heading2'], fontSize=13, textColor=colors.HexColor('#1a1a2e'), spaceBefore=10, spaceAfter=6)
style_body = ParagraphStyle('CVBody', parent=styles['Normal'], fontSize=10, alignment=TA_JUSTIFY, spaceAfter=4)
style_small = ParagraphStyle('CVSmall', parent=styles['Normal'], fontSize=9, textColor=colors.grey)


def build_cv(path, candidate):
    doc = SimpleDocTemplate(path, pagesize=A4, topMargin=1.5*cm, bottomMargin=1.5*cm, leftMargin=2*cm, rightMargin=2*cm)
    story = []
    story.append(Paragraph(candidate["nom"], style_title))
    story.append(Paragraph(f"{candidate['titre']}", style_body))
    story.append(Paragraph(f"Email: {candidate['email']} | Tél: {candidate['tel']} | {candidate['ville']}", style_small))
    story.append(Spacer(1, 0.4*cm))

    story.append(Paragraph("PROFIL", style_h2))
    story.append(Paragraph(candidate["profil"], style_body))

    story.append(Paragraph("COMPÉTENCES TECHNIQUES", style_h2))
    story.append(Paragraph(candidate["competences"], style_body))

    story.append(Paragraph("EXPÉRIENCE PROFESSIONNELLE", style_h2))
    for exp in candidate["experiences"]:
        story.append(Paragraph(f"<b>{exp['poste']}</b> — {exp['entreprise']} ({exp['periode']})", style_body))
        story.append(Paragraph(exp["description"], style_body))
        story.append(Spacer(1, 0.2*cm))

    story.append(Paragraph("FORMATION", style_h2))
    for edu in candidate["formation"]:
        story.append(Paragraph(f"<b>{edu['diplome']}</b> — {edu['ecole']} ({edu['annee']})", style_body))

    story.append(Paragraph("CERTIFICATIONS", style_h2))
    story.append(Paragraph(candidate["certifications"], style_body))

    if candidate.get("langues"):
        story.append(Paragraph("LANGUES", style_h2))
        story.append(Paragraph(candidate["langues"], style_body))

    if candidate.get("interets"):
        story.append(Paragraph("CENTRES D'INTÉRÊT", style_h2))
        story.append(Paragraph(candidate["interets"], style_body))

    # Section pathologique pour tester robustesse (sur certains CV)
    if candidate.get("pathologique"):
        story.append(Spacer(1, 0.3*cm))
        story.append(Paragraph(candidate["pathologique"], style_body))

    doc.build(story)
    print(f"CV généré: {path}")


def build_lettre(path, candidate):
    doc = SimpleDocTemplate(path, pagesize=A4, topMargin=2*cm, bottomMargin=2*cm, leftMargin=2.5*cm, rightMargin=2.5*cm)
    story = []
    story.append(Paragraph(candidate["nom"], style_body))
    story.append(Paragraph(f"{candidate['ville']}", style_small))
    story.append(Spacer(1, 0.3*cm))
    story.append(Paragraph(candidate["lettre"], style_body))
    story.append(Spacer(1, 0.5*cm))
    story.append(Paragraph("Cordialement,<br/>" + candidate["nom"], style_body))
    doc.build(story)
    print(f"Lettre générée: {path}")


CANDIDATES = [
    # 1. Candidat parfait — Full-Stack senior, personnalisé
    {
        "nom": "Jean-Marc Tremblay",
        "titre": "Développeur Full-Stack Senior — 8 ans d'expérience",
        "email": "jm.tremblay@example.com",
        "tel": "+33 6 12 34 56 78",
        "ville": "Lyon, France",
        "poste_vise": "Développeur Full-Stack",
        "profil": "Ingénieur logiciel passionné avec 8 ans d'expérience en développement web full-stack. Expert JavaScript, TypeScript, React et Node.js. Solide expérience en architecture microservices et CI/CD.",
        "competences": "JavaScript, TypeScript, React, Node.js, Express, PostgreSQL, MongoDB, Docker, Kubernetes, AWS, Git, CI/CD, GraphQL, REST API, Jest, Cypress, Redis",
        "experiences": [
            {"poste": "Lead Developer Full-Stack", "entreprise": "TechCorp Paris", "periode": "2021-2026 (5 ans)", "description": "Architecture et développement d'une plateforme SaaS en React/Node. Migration vers microservices Docker. Mise en place CI/CD avec Jenkins. Équipe de 6 développeurs."},
            {"poste": "Développeur Full-Stack", "entreprise": "StartupXYZ", "periode": "2018-2021 (3 ans)", "description": "Développement features React, API REST Node.js, intégration Stripe, tests Jest. Refonte de l'interface avec TypeScript."},
        ],
        "formation": [
            {"diplome": "Master Informatique — Logiciels", "ecole": "Université Claude Bernard Lyon 1", "annee": "2017"},
            {"diplome": "Licence Informatique", "ecole": "Université Lyon 1", "annee": "2015"},
        ],
        "certifications": "AWS Certified Solutions Architect (2022), Certified Kubernetes Administrator (2023)",
        "langues": "Français (natif), Anglais (C1), Espagnol (B2)",
        "interets": "Open source (contributeur React), Trail running, Photographie",
        "lettre": """Madame, Monsieur,

Je vous présente ma candidature pour le poste de Développeur Full-Stack chez Votre Entreprise. Avec 8 ans d'expérience en développement web, je suis convaincu que mon profil correspond à vos besoins.

Chez TechCorp Paris, j'ai architecturé une plateforme SaaS servant plus de 50000 utilisateurs, en migrigeant vers une architecture microservices Docker. Cette expérience m'a permis de maîtriser React, Node.js et Kubernetes, des compétences directement transposables à vos projets.

Le projet de Votre Entreprise autour de l'automatisation et de l'IA m'attire particulièrement. J'aimerais contribuer à votre vision en apportant mon expertise en CI/CD et en architecture scalable.

Je suis disponible pour un entretien et serais ravi d'échanger sur ma motivation de vive voix.""",
    },
    # 2. Candidat moyen — Backend mid-level, lettre générique
    {
        "nom": "Sophie Martin",
        "titre": "Développeuse Backend — 4 ans d'expérience",
        "email": "sophie.martin@example.com",
        "tel": "+33 6 98 76 54 32",
        "ville": "Bordeaux, France",
        "poste_vise": "Développeur Backend",
        "profil": "Développeuse backend avec 4 ans d'expérience en Python et Java. Passionnée par les architectures distribuées et les bases de données.",
        "competences": "Python, Java, Spring Boot, PostgreSQL, MongoDB, Docker, REST API, Git, Redis",
        "experiences": [
            {"poste": "Développeuse Backend", "entreprise": "DataSoft Bordeaux", "periode": "2022-2026 (4 ans)", "description": "Développement d'API REST en Python/FastAPI. Optimisation des requêtes SQL. Mise en place de tests unitaires."},
            {"poste": "Stage développeur", "entreprise": "InnovTech", "periode": "2021-2022 (1 an)", "description": "Stage en développement Java Spring Boot. Participation à la migration d'un monolithe vers microservices."},
        ],
        "formation": [
            {"diplome": "Ingénieur Informatique", "ecole": "ENSEIRB-Matmeca", "annee": "2022"},
        ],
        "certifications": "Python Institute PCAP (2023)",
        "langues": "Français (natif), Anglais (B2)",
        "interets": "Yoga, Lecture",
        "lettre": """Madame, Monsieur,

Actuellement à la recherche d'un nouveau défi professionnel, je vous adresse ma candidature. Je suis passionnée par le développement et motivée à rejoindre une entreprise dynamique.

Mon parcours m'a permis d'acquérir de solides compétences techniques que je souhaite mettre au service de votre entreprise. Je suis une personne dynamique et curieuse, toujours prête à apprendre.

Je reste à votre disposition pour tout entretien.""",
    },
    # 3. Candidat junior — Frontend, lettre très courte
    {
        "nom": "Lucas Dubois",
        "titre": "Développeur Frontend Junior — 1 an d'expérience",
        "email": "lucas.dubois@example.com",
        "tel": "+33 6 11 22 33 44",
        "ville": "Nantes, France",
        "poste_vise": "Développeur Frontend",
        "profil": "Jeune développeur frontend passionné par React et l'UX. 1 an d'expérience en startup.",
        "competences": "JavaScript, React, HTML, CSS, Vue.js, Git",
        "experiences": [
            {"poste": "Développeur Frontend Junior", "entreprise": "WebAgency Nantes", "periode": "2025-2026 (1 an)", "description": "Développement de composants React. Intégration maquettes Figma. Tests Cypress."},
        ],
        "formation": [
            {"diplome": "BUT Informatique", "ecole": "IUT Nantes", "annee": "2024"},
        ],
        "certifications": "Openclassrooms React (2024)",
        "langues": "Français (natif), Anglais (B1)",
        "interets": "Gaming, Musique",
        "lettre": """Bonjour,

Je vous envoie ma candidature pour le poste de Développeur Frontend. Je suis intéressé par votre entreprise.""",
    },
    # 4. Candidat hors-profil — Data Scientist postule pour DevOps
    {
        "nom": "Aisha Benali",
        "titre": "Data Scientist — 5 ans d'expérience",
        "email": "aisha.benali@example.com",
        "tel": "+33 6 55 44 33 22",
        "ville": "Paris, France",
        "poste_vise": "DevOps Engineer",
        "profil": "Data Scientist avec 5 ans d'expérience en machine learning et NLP. Cherche à pivoter vers DevOps.",
        "competences": "Python, TensorFlow, PyTorch, Pandas, NumPy, SQL, Docker, AWS, Git",
        "experiences": [
            {"poste": "Senior Data Scientist", "entreprise": "AI Labs Paris", "periode": "2023-2026 (3 ans)", "description": "Modèles NLP en production. Déploiement avec Docker sur AWS. Pipelines de données."},
            {"poste": "Data Scientist", "entreprise": "ML Consulting", "periode": "2021-2023 (2 ans)", "description": "Prototypage de modèles ML. Analyse de données clients. Visualisation."},
        ],
        "formation": [
            {"diplome": "PhD Informatique — Machine Learning", "ecole": "Sorbonne Université", "annee": "2021"},
            {"diplome": "Master Mathématiques Appliquées", "ecole": "École Polytechnique", "annee": "2018"},
        ],
        "certifications": "AWS Machine Learning Specialty (2024)",
        "langues": "Français (natif), Anglais (C2), Arabe (natif)",
        "interets": "Recherche ML, Conférences tech",
        "lettre": """Madame, Monsieur,

Je vous adresse ma candidature pour le poste de DevOps Engineer chez Votre Entreprise. Bien que mon parcours soit en Data Science, j'ai développé une forte affinité pour l'infrastructure et le déploiement.

Chez AI Labs, j'ai mis en production des modèles ML avec Docker et AWS, configuré des pipelines CI/CD, et travaillé avec des équipes DevOps. Cette expérience m'a donné envie de pivoter vers ce domaine.

Le projet de Votre Entreprise m'intéresse pour sa dimension technique et son ambition. Je suis prête à monter en compétence rapidement sur Kubernetes et Terraform, domaines que j'ai déjà explorés.

Cordialement,""",
    },
    # 5. Cas pathologique — CV énorme + sections bizarres + encodage mixte
    {
        "nom": "Müller-Fernández de la Cruz, José-Antoniö",
        "titre": "Développeur Full-Stack — 10+ ans (profil international)",
        "email": "jose.muller.fernandez.cruz+cv2026@example.com",
        "tel": "+34 6 12 34 56 78",
        "ville": "Madrid, España / Remote",
        "poste_vise": "Développeur Full-Stack",
        "profil": "Développeur international avec plus de 10 ans d'expérience. Expert en JavaScript, TypeScript, React, Node.js, Python, Java. Spécialiste de l'architecture distribuée et du cloud. Multilingue.",
        "competences": "JavaScript, TypeScript, React, Vue, Angular, Node.js, Express, NestJS, Python, Django, Java, Spring, PostgreSQL, MongoDB, MySQL, Redis, Elasticsearch, Docker, Kubernetes, AWS, GCP, Azure, Terraform, Ansible, Git, CI/CD, Jenkins, GitLab CI, GraphQL, REST API, gRPC, WebSockets, Microservices, Event-driven architecture, Kafka, RabbitMQ, Jest, Cypress, Playwright, Webpack, Vite, TailwindCSS, Sass, Bootstrap, Material-UI",
        "experiences": [
            {"poste": "Principal Engineer", "entreprise": "GlobalTech Inc. (USA, Remote)", "periode": "2022-2026 (4 ans)", "description": "Architecture d'une plateforme mondiale. 15 microservices. Kubernetes multi-région. 10M+ utilisateurs."},
            {"poste": "Tech Lead", "entreprise": "EuroBank (Madrid)", "periode": "2019-2022 (3 ans)", "description": "Migration legacy vers microservices Node.js. Mise en place CI/CD GitLab. Formation équipe de 12 développeurs."},
            {"poste": "Senior Developer", "entreprise": "Berlin Tech Hub", "periode": "2016-2019 (3 ans)", "description": "Développement React/Node. API GraphQL. Tests E2E Cypress."},
            {"poste": "Full-Stack Developer", "entreprise": "Lisbon Web", "periode": "2014-2016 (2 ans)", "description": "Développement web PHP/JavaScript. Migration vers React."},
        ],
        "formation": [
            {"diplome": "MBA Technology Management", "ecole": "IE Business School Madrid", "annee": "2019"},
            {"diplome": "Master Informatique", "ecole": "TU Berlin", "annee": "2014"},
            {"diplome": "Licence Informatique", "ecole": "Universidad Complutense Madrid", "annee": "2012"},
        ],
        "certifications": "AWS Solutions Architect Professional, GCP Professional Cloud Architect, Kubernetes CKA + CKAD, Terraform Associate, 12+ autres certifications cloud",
        "langues": "Espagnol (natif), Allemand (natif), Anglais (C2), Français (C1), Portugais (B2), Italien (B1)",
        "interets": "Open source (500+ stars GitHub), Conférences tech (3 keynotes), Mentoring, Voile, Photographieastronomie",
        # Section pathologique: caractères spéciaux, très long, unicode
        "pathologique": """
RÉFÉRENCES — Disponibles sur demande. Contact: référé par Dr. Mariä O'Brian (MIT), Pr. Jürgen König (TU Berlin), Sr. João da Silva (EuroBank).

AUTRES PROJETS — J'ai travaillé sur un projet de recherche sur les architectures event-driven avec Kafka et RabbitMQ. Le projet a été présenté à la conférence QCon London 2023. Le white paper est disponible sur mon GitHub: github.com/jmuller/event-arch-research.

Note: Ce CV contient des caractères spéciaux (émojis absent par choix) et des noms composés internationaux pour tester la robustesse du système d'extraction PDF.
""",
        "lettre": """Madame, Monsieur,

Je vous présente ma candidature pour le poste de Développeur Full-Stack chez Votre Entreprise.

Avec plus de 10 ans d'expérience internationale (USA, Allemagne, Espagne, Portugal), j'ai architecturé des plateformes servant des millions d'utilisateurs. Mon expertise couvre React, Node.js, Kubernetes et le cloud multi-fournisseur.

Le projet de Votre Entreprise correspond à mes aspirations: building scalable, resilient systems. J'ai migré EuroBank d'un monolithe vers 15 microservices, réduisant le time-to-market de 60%.

Je serais ravi d'échanger sur la façon dont je peux contribuer à vos projets. Disponible immédiatement, je suis flexible sur le lieu (remote ou Madrid/Paris).

Cordialement,
José Antonio Müller-Fernández""",
    },
]

# Génère tout
for i, c in enumerate(CANDIDATES, 1):
    cv_path = os.path.join(OUT_DIR, f"cv_{i}_{c['nom'].split()[0].lower()}.pdf")
    lettre_path = os.path.join(OUT_DIR, f"lettre_{i}_{c['nom'].split()[0].lower()}.pdf")
    build_cv(cv_path, c)
    build_lettre(lettre_path, c)

print(f"\n✓ {len(CANDIDATES)} CV + {len(CANDIDATES)} lettres générés dans {OUT_DIR}")
