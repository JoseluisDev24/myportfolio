interface ProjectsTitleProps {
  dict: Dictionary;
}

/**
 * Ocupa el camino vacío entre la portada y Turnafy, sin sumar alto.
 * Sin 3D o con movimiento reducido queda quieto; si no, lo mueve la escena.
 */
export default function ProjectsTitle({ dict }: ProjectsTitleProps) {
  return (
    <h2 id="projects-title" className="projects-title site-grid">
      <span data-projects-title className="projects-title-word">
        {dict.projects.title}
      </span>
    </h2>
  );
}
