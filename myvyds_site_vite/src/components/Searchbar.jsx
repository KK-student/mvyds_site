export default function Searchbar({ onSubmitFunction, form_element_id }) {
  return (
    <>
      <div className="searchbar" onSubmit={onSubmitFunction}>
        <form id={form_element_id}>
          <input type="text" name="input" />
          <button type="submit">Search</button>
        </form>
      </div>
    </>
  );
}
