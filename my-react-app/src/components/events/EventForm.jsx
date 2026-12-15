import { useState } from 'react'


function EventForm () {


const [formData, setFormData] = useState({
  title: '',
  description: '',
  category: 'Workshop',
  date: '',
  startTime: '',
  endTime: '',
  venue: '',
  capacity: '',

})

function handleChange(event) {
  const { name, value } = event.target

  setFormData({
    ...formData,
    [name]: value,
  }) 
}

function handleSubmit(event) {
    event.preventDefault()
    console.log('Event details:', formData)
  }


    return(

<div className="max-w-2xl mx-auto p-6">
  <h2 className="text-2xl font-bold mb-2">
    Create an event
  </h2>
  <p className="text-gray-500 mb-6">
    Fill in the details below.
  </p>
  
<form onSubmit={handleSubmit}>
    <div>
  <label>Event title</label>
  <input
    type="text"
    name="title"
    value={formData.title}
    onChange={handleChange}
    required
  />
</div>

<div>
  <label>Description</label>
  <textarea
    name="description"
    value={formData.description}
    onChange={handleChange}
    required
  />
</div>

<div>
  <label>Category</label>
  <select
    name="category"
    value={formData.category}
    onChange={handleChange}
  >
    <option value="Workshop">Workshop</option>
    <option value="Talk">Talk</option>
    <option value="Community">Community</option>
  </select>
</div>


<div>
  <label>Date</label>
  <input
    type="date"
    name="date"
    value={formData.date}
    onChange={handleChange}
    required
  />
</div>

<div>
  <label>Start time</label>
  <input
    type="time"
    name="startTime"
    value={formData.startTime}
    onChange={handleChange}
    required
  />
</div>



<div>
  <label>End time</label>
  <input
    type="time"
    name="endTime"
    value={formData.endTime}
    onChange={handleChange}
    required
  />
</div>



<div>
  <label>Venue</label>
  <input
    type="text"
    name="venue"
    value={formData.venue}
    onChange={handleChange}
    required
  />
</div>


<div>
  <label>Available seats</label>
  <input
    type="number"
    name="capacity"
    value={formData.capacity}
    onChange={handleChange}
    min="1"
    required
  />
</div>

<button type="submit">
  Create event
</button>
  </form>
</div>

    )


}
export default EventForm