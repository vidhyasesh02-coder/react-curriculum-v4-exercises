import { useContext, useState } from 'react';
import { SurveyContext } from '../SurveyContext';
import { QUESTION_TYPES } from '../surveyReducer';
import styles from '../StudentWork.module.css';

export function QuestionItem({ question }) {
  const [workingText, setWorkingText] = useState(question.question);
  const [editingOptionIndex, setEditingOptionIndex] = useState(null);
  const [workingOptionText, setWorkingOptionText] = useState('');
  const [newOptionText, setNewOptionText] = useState('');

  const { state, dispatch } = useContext(SurveyContext);

  const isEditing = state.ui.editingQuestionId === question.id;

  const formatQuestionType = (type) => {
    return type
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  };

  // Edit or cancel question editing
  const handleEdit = () => {
    if (isEditing) {
      dispatch({
        type: 'SET_EDITING_QUESTION',
        payload: { questionId: null },
      });
      setWorkingText(question.question);
    } else {
      setWorkingText(question.question);
      dispatch({
        type: 'SET_EDITING_QUESTION',
        payload: { questionId: question.id },
      });
    }
  };

  // Save question text
  const handleSave = () => {
    if (!workingText.trim()) {
      alert('Question text cannot be empty.');
      return;
    }

    dispatch({
      type: 'UPDATE_QUESTION_TEXT',
      payload: {
        id: question.id,
        newText: workingText.trim(),
      },
    });

    dispatch({
      type: 'SET_EDITING_QUESTION',
      payload: { questionId: null },
    });
  };

  // Delete question
  const handleDelete = () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this question?'
    );

    if (confirmed) {
      dispatch({
        type: 'DELETE_QUESTION',
        payload: { id: question.id },
      });
    }
  };

  // Edit an existing option
  const handleOptionEdit = (index, optionText) => {
    setEditingOptionIndex(index);
    setWorkingOptionText(optionText);
  };

  // Save option text
  const handleOptionSave = () => {
    if (!workingOptionText.trim()) {
      alert('Option text cannot be empty.');
      return;
    }

    dispatch({
      type: 'UPDATE_OPTION_TEXT',
      payload: {
        questionId: question.id,
        optionIndex: editingOptionIndex,
        newText: workingOptionText.trim(),
      },
    });

    setEditingOptionIndex(null);
    setWorkingOptionText('');
  };

  // Delete an option
  const handleOptionDelete = (index) => {
    if (question.options.length <= 2) {
      alert('A multiple-choice question must have at least two options.');
      return;
    }

    dispatch({
      type: 'DELETE_OPTION_FROM_QUESTION',
      payload: {
        questionId: question.id,
        optionIndex: index,
      },
    });

    if (editingOptionIndex === index) {
      setEditingOptionIndex(null);
      setWorkingOptionText('');
    }
  };

  // Add a new option
  const handleAddOption = () => {
    if (!newOptionText.trim()) {
      alert('Please enter an option.');
      return;
    }

    dispatch({
      type: 'ADD_OPTION_TO_QUESTION',
      payload: {
        questionId: question.id,
        optionText: newOptionText.trim(),
      },
    });

    setNewOptionText('');
  };

  return (
    <div className={styles['question-item']}>
      <div className={styles['question-header']}>
        <span className={styles['question-type']}>
          Question Type: {formatQuestionType(question.type)}
        </span>

        <div className={styles['question-actions']}>
          <button className={styles['edit-btn']} onClick={handleEdit}>
            {isEditing ? 'Cancel' : 'Edit'}
          </button>

          <button className={styles['delete-btn']} onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className={styles['question-content']}>
          <input
            type="text"
            value={workingText}
            onChange={(event) => setWorkingText(event.target.value)}
            placeholder="Enter question text"
          />

          <button onClick={handleSave}>Save</button>
          <button onClick={handleEdit}>Cancel</button>
        </div>
      ) : (
        <div className={styles['question-content']}>
          <h3>{question.question}</h3>
        </div>
      )}

      {question.type === QUESTION_TYPES.MULTIPLE_CHOICE && (
        <div className={styles['options-section']}>
          <h4>Answer Options:</h4>

          <ul>
            {question.options.map((option, index) => (
              <li key={index} className={styles['option-item']}>
                {editingOptionIndex === index ? (
                  <>
                    <input
                      type="text"
                      value={workingOptionText}
                      onChange={(event) =>
                        setWorkingOptionText(event.target.value)
                      }
                    />

                    <button onClick={handleOptionSave}>Save</button>

                    <button
                      onClick={() => {
                        setEditingOptionIndex(null);
                        setWorkingOptionText('');
                      }}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <span className={styles['option-text']}>{option}</span>

                    <button onClick={() => handleOptionEdit(index, option)}>
                      Edit
                    </button>
                  </>
                )}

                <button
                  onClick={() => handleOptionDelete(index)}
                  disabled={question.options.length <= 2}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>

          <div>
            <input
              type="text"
              value={newOptionText}
              onChange={(event) => setNewOptionText(event.target.value)}
              placeholder="Enter a new option"
            />

            <button onClick={handleAddOption}>Add Option</button>
          </div>
        </div>
      )}
    </div>
  );
}
