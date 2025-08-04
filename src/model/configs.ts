import mongoose from 'mongoose';

const ConfigSchema = new mongoose.Schema({
  title: String,
  url: String,
  mUrl: String,
  createTime: String,
  updateTime: String,
  deleteTime: String,
  createUser: String,
  updateUser: String,
  deleteUser: String,
  top: Number,
  isSelected: Number, // 0：未选 1:已选
  index: Number
});

const Config = mongoose.model('configs', ConfigSchema);

export default Config;
