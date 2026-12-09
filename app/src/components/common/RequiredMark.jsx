function RequiredMark({ value }) {
  const isFilled = Array.isArray(value)
    ? value.length > 0
    : value !== null && value !== undefined && String(value).trim() !== "";

  return isFilled ? null : <span className="text-red-500" aria-label="Campo obligatorio">*</span>;
}

export default RequiredMark;
