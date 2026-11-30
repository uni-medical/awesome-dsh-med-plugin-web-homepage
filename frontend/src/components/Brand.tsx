import { Link } from "react-router-dom";
import { useUiLanguage } from "../state/useUiLanguage";

export function Brand() {
  const logoUrl = `${import.meta.env.BASE_URL}images/sage-med-harness-logo.png`;
  const { zh } = useUiLanguage();
  const name = zh ? "书生·青囊" : "Sage-Med-Harness";

  return (
    <Link to="/" className="brand" aria-label={zh ? `${name}首页` : `${name} home`}>
      <img src={logoUrl} alt="" aria-hidden="true" />
      <span>
        <strong>{name}</strong>
      </span>
    </Link>
  );
}
