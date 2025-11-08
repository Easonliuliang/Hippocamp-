import logoMarkSvg from "../../../assets/icons/logo-mark.svg?raw";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="inline-block"
      dangerouslySetInnerHTML={{ __html: logoMarkSvg }}
    />
  );
}
