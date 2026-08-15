import { hierarchy, pack, select } from "d3"

type Skill = {
  name: string
  value: number
  color: string
  images: string[]
}

type SkillTree = {
  name: string
  children?: SkillTree[]
  value?: number
  color?: string
  images?: string[]
}

const asset = (filename: string): string => `./technologies/${filename}`

const skills: Skill[] = [
  { name: "Javascript", value: 6, color: "#f7e01d", images: [asset("javascript.svg")] },
  { name: "Node.js", value: 6, color: "#3d833e", images: [asset("nodejs.svg")] },
  { name: "REST API", value: 6, color: "#009b60", images: [asset("rest-api.svg")] },
  { name: "Python", value: 6, color: "#376d9b", images: [asset("python.svg")] },
  { name: "Next.js", value: 2, color: "#ffffff", images: [asset("nextjs.svg")] },
  { name: "React.js", value: 2, color: "#4f4f4f", images: [asset("react.svg")] },
  { name: "HTML/CSS", value: 6, color: "#f7f7f7", images: [asset("html5.svg"), asset("css3.svg")] },
  { name: "Tailwind", value: 2, color: "#258e9e", images: [asset("tailwind.svg")] },
  { name: "MySQL", value: 2, color: "#255172", images: [asset("mysql.svg")] },
  { name: "C#", value: 5, color: "#280164", images: [asset("csharp.svg")] },
  { name: "C++", value: 4, color: "#004283", images: [asset("cplusplus.svg")] },
  { name: "NoSQL", value: 6, color: "#0066b5", images: [asset("nosql.png")] },
  { name: "GCP", value: 2, color: "#f7f7f7", images: [asset("googlecloud.svg")] },
  { name: "PHP", value: 3, color: "#5b609b", images: [asset("php.svg")] },
  { name: "Git", value: 4, color: "#f7f7f7", images: [asset("git.svg")] },
  { name: "Express.js", value: 3, color: "#cece1c", images: [asset("express.svg")] },
  { name: "Typescript", value: 2, color: "#5a92bc", images: [asset("typescript.svg")] },
  { name: "FFMPEG", value: 2, color: "#2a6b2c", images: [asset("ffmpeg.png")] },
  { name: "SEO", value: 3, color: "#f7f7f7", images: [asset("seo.png")] },
]

function renderSkills(): void {
  const svgElement = document.querySelector<SVGSVGElement>("#skills-bubbles")
  if (!svgElement) return

  const diameter = 600
  const rootData: SkillTree = {
    name: "Skills",
    children: skills.map((skill) => ({ ...skill })),
  }

  const root = hierarchy(rootData).sum((node) => node.value ?? 0)
  const leaves = pack<SkillTree>().size([diameter, diameter]).padding(10)(root).leaves()
  const svg = select(svgElement)
    .attr("viewBox", "0 0 625 600")
    .attr("preserveAspectRatio", "xMidYMid meet")

  const nodeRoots = svg
    .selectAll<SVGGElement, (typeof leaves)[number]>("g.skill-node")
    .data(leaves)
    .join("g")
    .attr("class", "skill-node")
    .attr("transform", (node) => `translate(${node.x} ${node.y})`)

  const nodes = nodeRoots
    .append("g")
    .attr("class", "skill-bubble")
    .style("animation-delay", (_, index) => `${index * 25}ms`)

  nodes
    .append("circle")
    .attr("r", (node) => node.r)
    .style("fill", (node) => node.data.color ?? "#fff")

  nodes.each(function addImages(node): void {
    const images = node.data.images ?? []
    const group = select(this)

    if (images.length === 1) {
      const size = node.r * 1.3
      group
        .append("image")
        .attr("href", images[0])
        .attr("x", -size / 2)
        .attr("y", -size / 2)
        .attr("width", size)
        .attr("height", size)
        .attr("preserveAspectRatio", "xMidYMid meet")
      return
    }

    const size = node.r * 0.92
    images.forEach((image, index) => {
      group
        .append("image")
        .attr("href", image)
        .attr("x", index === 0 ? -node.r * 0.9 : -node.r * 0.02)
        .attr("y", -size / 2)
        .attr("width", size)
        .attr("height", size)
        .attr("preserveAspectRatio", "xMidYMid meet")
    })
  })

  nodes.append("title").text((node) => node.data.name)
}

function renderParticles(): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

  const host = document.querySelector<HTMLElement>("#particles")
  if (!host) return

  const canvas = document.createElement("canvas")
  const context = canvas.getContext("2d")
  if (!context) return

  type Particle = {
    x: number
    y: number
    velocityX: number
    velocityY: number
  }

  let width = window.innerWidth
  let height = window.innerHeight
  let animationFrame = 0
  let particles: Particle[] = []

  const createParticle = (): Particle => ({
    x: Math.random() * width,
    y: Math.random() * height,
    velocityX: 0.18 + Math.random() * 0.18,
    velocityY: -(0.18 + Math.random() * 0.18),
  })

  const resize = (): void => {
    width = window.innerWidth
    height = window.innerHeight
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * pixelRatio)
    canvas.height = Math.round(height * pixelRatio)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    particles = Array.from({ length: 80 }, createParticle)
  }

  const draw = (): void => {
    context.clearRect(0, 0, width, height)
    context.globalAlpha = 0.5
    context.fillStyle = "#fff"

    for (const particle of particles) {
      particle.x += particle.velocityX
      particle.y += particle.velocityY

      if (particle.x > width + 1 || particle.y < -1) {
        if (Math.random() < 0.5) {
          particle.x = -1
          particle.y = Math.random() * height
        } else {
          particle.x = Math.random() * width
          particle.y = height + 1
        }
      }

      context.fillRect(particle.x, particle.y, 1, 1)
    }

    context.globalAlpha = 1
    animationFrame = window.requestAnimationFrame(draw)
  }

  const handleVisibility = (): void => {
    window.cancelAnimationFrame(animationFrame)
    if (!document.hidden) draw()
  }

  canvas.setAttribute("aria-hidden", "true")
  host.append(canvas)
  resize()
  draw()

  window.addEventListener("resize", resize, { passive: true })
  document.addEventListener("visibilitychange", handleVisibility)
}

function secureExternalLinks(): void {
  const links = document.querySelectorAll<HTMLAnchorElement>('a[href^="http"]')
  for (const link of links) {
    link.target = "_blank"
    link.rel = "noopener noreferrer"
  }
}

renderSkills()
secureExternalLinks()
renderParticles()
