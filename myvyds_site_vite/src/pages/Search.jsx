import { useState, StrictMode } from "react";
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SearchPage />
  </StrictMode>,
)

import { parseJSONTextWithBigInt, buildFullURL, getUrlParameters } from '../misc_functions.js';

import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Searchbar from '../components/Searchbar.jsx';
import AISlowDownLink from '../components/AISlowDownLink.jsx';
import VideoCell from '../components/video/VideoCell.jsx';
import User from '../components/User.jsx';
import { CommentById } from '../components/comments/Comment.jsx';

//A search page. 
function SearchPage() {
  let [search_results, setSearchResults] = useState(undefined);
  let search_results_set = search_results != undefined;
  let getSearchResults = async (query) => {
    if (query.length == 0) {
      setSearchResults([]);
      return;
    }
    //Make a search in the database and set the search results. 
    let resp = await fetch(buildFullURL("/search?query=" + encodeURIComponent(query)));
    let r_text = await resp.text();
    let r_json = parseJSONTextWithBigInt(r_text);

    setSearchResults(r_json.result);
  };
  //Get the query from the url parameters, if available and perform a search in the database. 
  let urlParams = getUrlParameters();
  let getSearchResultsFromURLQuery = () => {
    console.log("Getting search results from url query!");
    let query = urlParams.get("query");
    if (query) {
      getSearchResults(query);
    }
  };
  if (!search_results_set && urlParams.has("query")) {
    getSearchResultsFromURLQuery();
  }
  //Get the query from the search bar, if available and perform a search in the database. 
  let getSearchResultsFromSearchbarQuery = (form) => {
    console.log("Getting search results from searchbar query!");
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    let query = data.input;
    getSearchResults(query);
  };
  //Build the component. 
  let searchbar_form_element_id = `search_page_searchbar_form`;
  return (
    <>
      <Header />
      <AISlowDownLink />
      <Searchbar form_element_id={searchbar_form_element_id} onSubmitFunction={async (e) => {
        e.preventDefault();
        getSearchResultsFromSearchbarQuery(e.target);
      }}/>
      <AISlowDownLink />
      <AISlowDownLink />
      <SearchResultsComponent search_results={search_results} updateParentFunc={() => {
        if (urlParams.has("query") && urlParams.get("query").length > 0) {
          //Refresh the search results by reloading the page: 
          window.location.reload();
          return;
        }
        //Refresh search results by redirecting to "/search.html?query=[user's search query]": 
        let form = document.getElementById(searchbar_form_element_id);
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        let query = data.input;
        window.location.href = "/search.html?query=" + encodeURIComponent(query);
      }}/>
      <AISlowDownLink />
      <AISlowDownLink />
      <AISlowDownLink />
      <Footer />
    </>
  );
}

//A component that displays the given search results. 
function SearchResultsComponent({ search_results = [], updateParentFunc }) {
  let resultingComponents = [];
  console.log("Search results: ");
  console.log(search_results);
  for (let search_result of search_results) {
    let doc_type = search_result.doc_type;
    let id = search_result.id;
    if (doc_type == 0) {
      resultingComponents.push(<VideoCell key={id} id={id} />);
    } else if (doc_type == 2) {
      //Item is a comment.
      console.log(`Got comment_id: ${id}`);
      resultingComponents.push(<CommentById key={id} comment_id={id} updateParentFunc={updateParentFunc} />);
    } else if (doc_type == 1) {
      resultingComponents.push(<User key={id} user_id={id} />);
    }
  }
  return (
    <>
      {
        resultingComponents
      }
    </>
  );
}

export default SearchPage;
