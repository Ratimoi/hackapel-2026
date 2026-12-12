type Opcao<T extends string> = {
  id: T;
  rotulo: string;
  desabilitada?: boolean;
};

export function Segmentado<T extends string>({
  opcoes,
  valor,
  onChange,
  compacto = false,
}: {
  opcoes: readonly Opcao<T>[];
  valor: T;
  onChange: (id: T) => void;
  compacto?: boolean;
}) {
  return (
    <div className="flex gap-0.5 rounded-[14px] bg-[rgba(120,120,128,.14)] p-[3px]">
      {opcoes.map(({ id, rotulo, desabilitada }) => (
        <button
          key={id}
          type="button"
          aria-pressed={valor === id}
          disabled={desabilitada}
          onClick={() => onChange(id)}
          className={`rounded-[11px] text-[13px] disabled:opacity-50 ${
            compacto ? "flex-1 px-1.5 py-2" : "px-4 py-2"
          } ${
            valor === id
              ? "bg-white font-bold text-tinta shadow-[0_1px_4px_rgba(30,45,70,.14)]"
              : "font-medium text-texto"
          }`}
        >
          {rotulo}
        </button>
      ))}
    </div>
  );
}
