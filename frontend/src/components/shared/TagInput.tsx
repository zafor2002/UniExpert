import React, { useState } from 'react';
import SkillChip from './SkillChip';

interface TagInputProps {
  id: string;
  values: string[];
  onChange: (values: string[]) => void;
}

/** A list of short words such as skills: type one and press Enter. */
const TagInput: React.FC<TagInputProps> = ({ id, values, onChange }) => {
  const [text, setText] = useState('');

  const add = () => {
    const value = text.trim().replace(/,+$/, '');
    if (value && !values.some((v) => v.toLowerCase() === value.toLowerCase())) onChange([...values, value]);
    setText('');
  };

  return (
    <div className="space-y-2">
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {values.map((v) => (
            <SkillChip key={v} skill={v} variant="neutral" onRemove={() => onChange(values.filter((x) => x !== v))} />
          ))}
        </div>
      )}
      <input
        id={id}
        className="input"
        placeholder="Type and press Enter"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
      />
    </div>
  );
};

export default TagInput;
