// Local replacement for the Google Maps loader: the map keeps its static
// placeholder image and the office search works on the embedded data only.
async function initMap() {}
window.Geocoder = async function () {
  return { results: [] };
};
