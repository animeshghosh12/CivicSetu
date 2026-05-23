import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema({
  reportId: {
    type: String,
    required: true,
    unique: true
  },
  title: { 
    type: String, 
    required: true 
  },
  category: { 
    type: String, 
    required: true,
    enum: [
      'Roads & Transport', 
      'Water Management', 
      'Sanitation & Garbage', 
      'Electricity & Streetlights', 
      'Drainage', 
      'Police', 
      'Traffic', 
      'Health', 
      'Transport', 
      'Fire & Emergency', 
      'Town Planning', 
      'Encroachment', 
      'Parks & Gardens', 
      'Grievance'
    ]
  },
  description: { 
    type: String, 
    required: true 
  },
  imageUrl: { 
    type: String 
  },
  status: { 
    type: String, 
    enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'], 
    default: 'Pending' 
  },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  },
  resolutionText: { 
    type: String, 
    default: '' 
  },
  resolutionImageUrl: { 
    type: String, 
    default: '' 
  },
  citizenUser: { 
    type: String, 
    required: true 
  },
  alternateEmail: {
    type: String,
    default: ''
  },
  contactPhone: { 
    type: String, 
    default: '' 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});

const Issue = mongoose.model('Issue', issueSchema);
export default Issue;