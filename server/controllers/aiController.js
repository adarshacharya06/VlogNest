const fetch = require('node-fetch');

const generateVlogCaption = async (req, res) => {
  try {
    const { caption = 'vlog adventure', postType = 'post', budget, loc, desc, numCaptions = 3 } = req.body;
    
    const captions = [];
    for (let i = 0; i < Math.min(numCaptions, 5); i++) {
      const content = caption || desc || 'epic vlog adventure';
      const location = loc || 'amazing place';
      const prompt = `Vlog caption ${i+1}: "${content}". Location: ${location}. ${budget ? 'Budget: $' + budget : ''} Poetic emojis hashtags <140 chars.`;
      
      const response = await fetch('https://api-inference.huggingface.co/models/gpt2', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer hf_dummy_free' },
        body: JSON.stringify({ inputs: prompt, parameters: { max_length: 100, temperature: 0.8 + i*0.05, do_sample: true, top_p: 0.9 } })
      });
      
      const data = await response.json();
      let newCap = data[0]?.generated_text?.trim() || '';
      newCap = newCap.replace(prompt, '').replace(/^\W+|\W+$/g, '').slice(0, 140);
      if (newCap.length > 10 && !captions.some(c => c.includes(newCap.slice(0,40)))) captions.push(newCap);
    }
    
    const finalCaptions = captions.length >= 2 ? captions : [
      `${content} in ${location} ✨ Epic moments! #VlogLife #Travel ${hashtagsFromContent(content)}`,
      `Loving ${content} vibes at ${location} 🌟 Who's next? #Vlogger #Adventure ${hashtagsFromContent(content)}`,
      `New vlog: ${content} ${budget ? '$' + budget + ' ' : ''}${location} magic! #${postType} #Explore`
    ].slice(0,3);

    const hashtags = generateHashtags(caption, loc, postType, budget);
    
    res.json({
      caption: finalCaptions[0],
      captions: finalCaptions,
      hashtags: hashtags,
      titleSuggestions: finalCaptions.map((c, i) => (caption.split(' ')[0] || 'Vlog') + ` #${i+1}`)
    });
  } catch (err) {
    const content = caption || desc || loc || 'vlog adventure';
    const location = loc || 'beautiful place';
    const hashtags = generateHashtags(content, location, postType, budget);
    
    const fallbackCaption = `${content} in ${location} 🌟 Vlog vibes! ${hashtags}`;
    
    res.json({
      caption: fallbackCaption,
      captions: [
        fallbackCaption,
        `Loving ${content} at ${location} ✨ #VlogLife`,
        `${location} ${postType} adventure! #Travel #Vlogger`
      ],
      hashtags: hashtags,
      titleSuggestions: [`${content} Vlog`, `${location} Story`, 'Adventure Awaits']
    });
  }
};

function hashtagsFromContent(text) {
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  const trends = words.map(w => '#' + w.charAt(0).toUpperCase() + w.slice(1)).slice(0,3);
  return trends.join(' ');
}

const generateHashtags = (caption, loc, postType, budget) => {
  const text = (caption || loc || budget || postType || 'vlog').toLowerCase();
  const words = text.split(/\s+/).filter(w => w.length > 2);
  const tags = new Set(['#VlogLife', '#Travel', '#Vlogger']);
  
  // Dynamic from input
  words.forEach(w => {
    if (w.length > 3) tags.add('#' + w.charAt(0).toUpperCase() + w.slice(1));
  });
  
  // Trends match
  const trends = ['usa', 'trip', 'paris', 'bali', 'dubai', 'kayak', 'udupi', 'beach', 'food', 'fashion'];
  trends.filter(t => text.includes(t)).forEach(t => tags.add('#' + t.charAt(0).toUpperCase() + t.slice(1)));
  
  if (budget) tags.add('#BudgetTravel');
  
  return Array.from(tags).slice(0, 8).join(' ');
};

module.exports = { generateVlogCaption, generateHashtags };

