/** O quadrado central do logótipo Ovikele. As pontas não se lêem num tamanho tão pequeno. */
export function BrandMark({ size }: { size: number }) {
  return (
    <svg aria-hidden viewBox="168 168 176 176" width={size} height={size}>
      <rect x="168" y="168" width="176" height="176" rx="38" fill="#FBF6EC" />
      <path d="M176 256V208Q176 176 208 176H256V256Z" fill="#C8102E" />
      <path d="M212 190L236 230H188Z" fill="#FFFFFF" />
      <path d="M212 197.5L229.5 226.5H194.5Z" fill="#C8102E" />
      <path d="M212 205L224 224H200Z" fill="#111111" />
      <path d="M256 176H304Q336 176 336 208V256H256Z" fill="#F7B500" />
      <path
        d="M276 184L292 200L276 216L260 200ZM308 184L324 200L308 216L292 200ZM308 216L324 232L308 248L292 232Z"
        fill="#C8102E"
      />
      <path d="M176 256H256V336H208Q176 336 176 304Z" fill="#111111" />
      <path
        d="M176 296L192 278L208 296L224 278L240 296L256 278V292L240 310L224 292L208 310L192 292L176 310Z"
        fill="#F7B500"
      />
      <path d="M256 256H336V304Q336 336 304 336H256Z" fill="#C8102E" />
      <rect x="284" y="290" width="36" height="8" rx="1.5" fill="#111111" />
      <rect x="284" y="306" width="36" height="8" rx="1.5" fill="#111111" />
      <path d="M256 176V336M176 256H336" stroke="#FBF6EC" strokeWidth="3" />
      <circle cx="256" cy="256" r="31" fill="#FBF6EC" />
      <circle cx="256" cy="256" r="27" fill="#C8102E" />
      <circle cx="256" cy="256" r="20" fill="#FFFFFF" />
      <circle cx="256" cy="256" r="13.5" fill="#C8102E" />
      <circle cx="256" cy="256" r="5.4" fill="#FFFFFF" />
    </svg>
  );
}
