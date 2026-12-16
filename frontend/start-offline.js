const utils = require("react-dev-utils/WebpackDevServerUtils");
const prepareUrls = utils.prepareUrls;

utils.prepareUrls = (...args) => {
  const urls = prepareUrls(...args);
  return { ...urls, lanUrlForConfig: urls.lanUrlForConfig || "localhost" };
};
