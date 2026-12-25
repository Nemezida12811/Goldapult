import type {Bank} from '../questions'

/** Same order as in questions.ts: question, then options in their original order. */
export const en: Pick<Bank, 'about'> = {
  about: [
    ['What colour are your eyes?', 'What colour are {name}’s eyes?', 'Brown', 'Blue', 'Green', 'Grey'],
    ['In which season were you born?', 'In which season was {name} born?', 'Winter', 'Spring', 'Summer', 'Autumn'],
    ['What would you order in a restaurant?', 'What would {name} order in a restaurant?', 'Pizza', 'Sushi', 'Steak', 'Salad'],
    ['When do you like to work or study most?', 'When does {name} work best?', 'In the morning', 'In the afternoon', 'In the evening', 'At night'],
    ['Which pet would you get?', 'Which pet would {name} get?', 'A cat', 'A dog', 'A parrot', 'A lizard'],
    ['Where would you go on holiday?', 'Where would {name} go on holiday?', 'To the sea', 'To the mountains', 'To a big city', 'I’d stay home'],
    ['Which superpower would you choose?', 'Which superpower would {name} choose?', 'Flying', 'Being invisible', 'Reading minds', 'Stopping time'],
    ['What kind of film would you watch today?', 'What kind of film would {name} watch today?', 'Comedy', 'Horror', 'Sci-fi', 'Drama'],
    ['What do you drink in the morning?', 'What does {name} drink in the morning?', 'Coffee', 'Tea', 'Water', 'Nothing'],
    ['How many alarms do you set?', 'How many alarms does {name} set?', 'None', 'One', 'Two or three', 'More than three'],
    ['What would you save first in a zombie apocalypse?', 'What would {name} save first from zombies?', 'Food', 'My phone', 'My friends', 'Myself'],
    ['What would you spend a million on?', 'What would {name} spend a million on?', 'A house', 'Travel', 'A car', 'I’d save it'],
    ['Which dessert is yours?', 'Which dessert will {name} pick?', 'Ice cream', 'Cake', 'Chocolate', 'Fruit'],
    ['What do you do when you’re running late?', 'What does {name} do when running late?', 'I run', 'I text “on my way”', 'I take my time', 'I’m never late'],
    ['What music would you play in the car?', 'What music would {name} play in the car?', 'Rock', 'Pop', 'Rap', 'Electronic'],
    ['Which game would you pick for the evening?', 'Which game would {name} pick for the evening?', 'A shooter', 'A strategy', 'A co-op', 'A board game'],
    ['What are you most afraid of?', 'What is {name} most afraid of?', 'Heights', 'Spiders', 'The dark', 'Deadlines'],
    ['What is your favourite weather?', 'What weather does {name} like?', 'Heat', 'Rain', 'Snow', 'Cool and sunny'],
    ['What do you do when you’re bored?', 'What does {name} do when bored?', 'Scroll my phone', 'Sleep', 'Play games', 'Go for a walk'],
    ['Which pizza could you never eat?', 'Which pizza could {name} never eat?', 'With pineapple', 'With fish', 'With mushrooms', 'I’ll eat any'],
  ],
}
