const { scopedFilter } = require('../../../middlewares/ownership');
const mongoose = require('mongoose');
const { isStockActivity, removeStockActivity } = require('./stockActivity');

const remove = async (Model, req, res) => {
  // Find the document by id and delete it
  let updates = {
    removed: true,
  };
  // Find the document by id and delete it
  const result = isStockActivity(Model)
    ? await removeStockActivity(Model, mongoose.model('StockTracking'), req)
    : await Model.findOneAndUpdate(
        {
          _id: req.params.id,
          ...scopedFilter(Model, req),
        },
        { $set: updates },
        {
          new: true, // return the new result instead of the old one
        }
      ).exec();
  // If no results found, return document not found
  if (!result) {
    return res.status(404).json({
      success: false,
      result: null,
      message: 'No document found ',
    });
  } else {
    return res.status(200).json({
      success: true,
      result,
      message: 'Successfully Deleted the document ',
    });
  }
};

module.exports = remove;
