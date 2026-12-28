export const Choices = ({ legend, name, value, onChange, options }) => (
  <fieldset className="choices">
    <legend>{legend}</legend>
    {options.map(([key, label]) => (
      <label key={key}><input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} /><span>{label}</span></label>
    ))}
  </fieldset>
);
