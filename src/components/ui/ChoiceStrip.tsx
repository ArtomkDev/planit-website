type Choice = { value: string; label: string };

export function ChoiceStrip({ name, legend, controls, choices }: {
  name: string;
  legend: string;
  controls: string;
  choices: [Choice, Choice] | [Choice, Choice, Choice];
}) {
  return (
    <fieldset className="choice-strip mt-6" data-count={choices.length}>
      <legend className="sr-only">{legend}</legend>
      {choices.map(({ value, label }, index) => (
        <label key={value}>
          <input className="sr-only" type="radio" name={name} value={value} defaultChecked={index === 0} aria-controls={controls} />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
