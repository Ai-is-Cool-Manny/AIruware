'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface QuizQuestion {
    id: number
    question: string
    options: string[]
    correctAnswer: number
    explanation: string
}

interface RawExercise {
    id: number
    chapterId: number
    type: 'multiple-choice' | 'matching'
    question: string
    questionCN: string
    options?: { id: string; text: string; correct: boolean }[]
    explanation: string
    explanationCN: string
}

export default function PracticePage() {
    const [selectedExercise, setSelectedExercise] = useState<string | null>(null)
    const [currentQuestion, setCurrentQuestion] = useState(0)
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
    const [showResult, setShowResult] = useState(false)
    const [score, setScore] = useState(0)
    const [quizCompleted, setQuizCompleted] = useState(false)
    const [bankQuestions, setBankQuestions] = useState<QuizQuestion[]>([])
    const [totalBankCount, setTotalBankCount] = useState(0)
    const [completedCount, setCompletedCount] = useState(0)
    const [wrongIds, setWrongIds] = useState<number[]>([])

    useEffect(() => {
        const savedCount = localStorage.getItem('ruware_practice_completed')
        if (savedCount) {
            setCompletedCount(parseInt(savedCount, 10) || 0)
        }
        try {
            const savedWrong = localStorage.getItem('ruware_wrong_questions')
            if (savedWrong) setWrongIds(JSON.parse(savedWrong))
        } catch {
            // ignore
        }
        fetch('/data/questions.json')
            .then(res => res.json())
            .then(data => {
                const all: RawExercise[] = data.exercises || []
                setTotalBankCount(all.length)
                const mcQuestions: QuizQuestion[] = all
                    .filter(ex => ex.type === 'multiple-choice' && ex.options && ex.options.length > 0)
                    .map(ex => ({
                        id: ex.id,
                        question: `${ex.question}${ex.questionCN ? ` (${ex.questionCN})` : ''}`,
                        options: ex.options!.map(o => o.text),
                        correctAnswer: Math.max(0, ex.options!.findIndex(o => o.correct)),
                        explanation: ex.explanationCN || ex.explanation,
                    }))
                setBankQuestions(mcQuestions)
            })
            .catch(() => {})
    }, [])

    const exercises = [
        {
            id: 'ruware',
            title: '汝瓷英语综合测验',
            description: '覆盖全书核心文化与工艺选择题',
            icon: '🏺',
            questions: bankQuestions.length || 4,
        },
        {
            id: 'vocabulary',
            title: '专业词汇与配对',
            description: '前往互动题库（含连线配对题）',
            icon: '📚',
            questions: totalBankCount || 10,
            href: '/practice/exercises',
        },
        {
            id: 'grammar',
            title: '分单元语法与阅读',
            description: '进入课程按单元学习语法要点',
            icon: '✍️',
            questions: 10,
            href: '/course',
        },
        {
            id: 'ai',
            title: 'AI 句型润色训练',
            description: '使用 AI 助教实时批改英语表达',
            icon: '🤖',
            questions: 1,
            href: '/assistant',
        },
    ]

    const fallbackQuestions: QuizQuestion[] = [
        {
            id: 1,
            question: 'Ru Ware is one of the _____ great kilns of the Song Dynasty.',
            options: ['three', 'four', 'five', 'six'],
            correctAnswer: 2,
            explanation: '宋代五大名窑：汝、官、哥、钧、定。',
        },
        {
            id: 2,
            question: 'The characteristic glaze color of Ru Ware is described as _____.',
            options: ['sky-blue', 'jade-green', 'ivory-white', 'deep-purple'],
            correctAnswer: 0,
            explanation: '汝瓷以"天青色"（sky-blue）釉色著称，形容为"雨过天青云破处"。',
        },
        {
            id: 3,
            question: 'The special ingredient added to Ru Ware glaze was _____.',
            options: ['gold', 'silver', 'agate', 'jade'],
            correctAnswer: 2,
            explanation: '汝瓷釉料中加入了玛瑙（agate），使釉面更加温润。',
        },
        {
            id: 4,
            question: 'The crackle patterns on Ru Ware are also called _____.',
            options: ['ice crackle', 'fire lines', 'water marks', 'wind traces'],
            correctAnswer: 0,
            explanation: '汝瓷表面的开片纹理被称为"冰裂纹"（ice crackle）。',
        },
    ]

    const baseQuestions = bankQuestions.length > 0 ? bankQuestions : fallbackQuestions
    const quizQuestions =
        selectedExercise === 'wrong'
            ? baseQuestions.filter(q => wrongIds.includes(q.id))
            : baseQuestions

    const handleAnswerSelect = (answerIndex: number) => {
        if (!showResult) {
            setSelectedAnswer(answerIndex)
        }
    }

    const handleSubmitAnswer = () => {
        if (selectedAnswer !== null) {
            setShowResult(true)
            const cur = quizQuestions[currentQuestion]
            const isRight = selectedAnswer === cur.correctAnswer
            if (isRight) {
                setScore(score + 1)
                if (wrongIds.includes(cur.id)) {
                    const nextWrong = wrongIds.filter(id => id !== cur.id)
                    setWrongIds(nextWrong)
                    localStorage.setItem('ruware_wrong_questions', JSON.stringify(nextWrong))
                }
            } else if (!wrongIds.includes(cur.id)) {
                const nextWrong = [...wrongIds, cur.id]
                setWrongIds(nextWrong)
                localStorage.setItem('ruware_wrong_questions', JSON.stringify(nextWrong))
            }
        }
    }

    const handleNextQuestion = () => {
        if (currentQuestion < quizQuestions.length - 1) {
            setCurrentQuestion(currentQuestion + 1)
            setSelectedAnswer(null)
            setShowResult(false)
        } else {
            const nextCount = completedCount + quizQuestions.length
            setCompletedCount(nextCount)
            localStorage.setItem('ruware_practice_completed', String(nextCount))
            setQuizCompleted(true)
        }
    }

    const handleRestartQuiz = () => {
        setCurrentQuestion(0)
        setSelectedAnswer(null)
        setShowResult(false)
        setScore(0)
        setQuizCompleted(false)
        setSelectedExercise(null)
    }

    if (quizCompleted) {
        const percentage = Math.round((score / quizQuestions.length) * 100)
        return (
            <div className="min-h-screen bg-ruware-clay-100 py-12">
                <div className="container-custom">
                    <div className="max-w-2xl mx-auto">
                        <div className="card p-12 text-center">
                            <div className="text-6xl mb-6">
                                {percentage >= 80 ? '🎉' : percentage >= 60 ? '👍' : '💪'}
                            </div>
                            <h2 className="text-3xl font-bold text-ruware-kiln-800 mb-4">
                                练习完成！
                            </h2>
                            <div className="text-6xl font-bold text-gradient-ruware mb-6">
                                {percentage}%
                            </div>
                            <p className="text-xl text-ruware-kiln-600 mb-8">
                                您答对了 {score} / {quizQuestions.length} 题
                            </p>
                            <div className="space-y-3">
                                <button
                                    onClick={handleRestartQuiz}
                                    className="w-full btn-primary"
                                >
                                    返回练习列表
                                </button>
                                <button
                                    onClick={() => {
                                        setQuizCompleted(false)
                                        setCurrentQuestion(0)
                                        setSelectedAnswer(null)
                                        setShowResult(false)
                                        setScore(0)
                                    }}
                                    className="w-full btn-secondary"
                                >
                                    再做一次
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (selectedExercise && quizQuestions.length > 0) {
        const question = quizQuestions[currentQuestion] || quizQuestions[0]

        return (
            <div className="min-h-screen bg-ruware-clay-100 py-12">
                <div className="container-custom">
                    <div className="max-w-3xl mx-auto">
                        {/* Progress Bar */}
                        <div className="mb-8">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-semibold text-ruware-kiln-700">
                                    问题 {currentQuestion + 1} / {quizQuestions.length}
                                </span>
                                <span className="text-sm font-semibold text-ruware-sky-600">
                                    得分: {score}
                                </span>
                            </div>
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* Question Card */}
                        <div className="card p-8 mb-6">
                            <h2 className="text-2xl font-bold text-ruware-kiln-800 mb-8">
                                {question.question}
                            </h2>

                            <div className="space-y-4">
                                {question.options.map((option, index) => {
                                    const isSelected = selectedAnswer === index
                                    const isCorrect = index === question.correctAnswer
                                    const showCorrect = showResult && isCorrect
                                    const showIncorrect = showResult && isSelected && !isCorrect

                                    return (
                                        <button
                                            key={index}
                                            onClick={() => handleAnswerSelect(index)}
                                            disabled={showResult}
                                            className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${showCorrect
                                                ? 'border-green-500 bg-green-50'
                                                : showIncorrect
                                                    ? 'border-red-500 bg-red-50'
                                                    : isSelected
                                                        ? 'border-ruware-sky-500 bg-ruware-sky-50'
                                                        : 'border-ruware-clay-200 hover:border-ruware-sky-300 hover:bg-ruware-clay-50'
                                                } ${showResult ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium text-ruware-kiln-800">{option}</span>
                                                {showCorrect && (
                                                    <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                )}
                                                {showIncorrect && (
                                                    <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
                                                )}
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>

                            {showResult && (
                                <div className={`mt-6 p-4 rounded-xl ${selectedAnswer === question.correctAnswer
                                    ? 'bg-green-50 border-2 border-green-200'
                                    : 'bg-red-50 border-2 border-red-200'
                                    }`}>
                                    <p className={`font-semibold mb-2 ${selectedAnswer === question.correctAnswer
                                        ? 'text-green-700'
                                        : 'text-red-700'
                                        }`}>
                                        {selectedAnswer === question.correctAnswer ? '✓ 回答正确！' : '✗ 回答错误'}
                                    </p>
                                    <p className="text-ruware-kiln-700">{question.explanation}</p>
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-4">
                            <button
                                onClick={handleRestartQuiz}
                                className="btn-secondary"
                            >
                                退出练习
                            </button>
                            {!showResult ? (
                                <button
                                    onClick={handleSubmitAnswer}
                                    disabled={selectedAnswer === null}
                                    className={`flex-1 ${selectedAnswer === null
                                        ? 'bg-ruware-clay-300 text-ruware-kiln-500 cursor-not-allowed px-6 py-3 rounded-xl font-semibold'
                                        : 'btn-primary'
                                        }`}
                                >
                                    提交答案
                                </button>
                            ) : (
                                <button
                                    onClick={handleNextQuestion}
                                    className="flex-1 btn-primary"
                                >
                                    {currentQuestion < quizQuestions.length - 1 ? '下一题' : '查看结果'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-ruware-clay-100">
            {/* Header */}
            <section className="py-12 bg-white border-b border-ruware-clay-200">
                <div className="container-custom">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 bg-ruware-sky-100 text-ruware-sky-700 px-3 py-1.5 rounded-full text-sm font-medium mb-4">
                            <span>📝</span>
                            <span>互动练习</span>
                        </div>
                        <h1 className="text-3xl lg:text-4xl font-bold text-ruware-kiln-800 mb-4">
                            练习中心
                        </h1>
                        <p className="text-lg text-ruware-kiln-600">
                            通过多样化的练习形式，巩固所学知识，提升英语能力
                        </p>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="py-8">
                <div className="container-custom">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="card-warm p-5 text-center">
                            <div className="text-2xl font-bold text-ruware-sky-600">{completedCount}</div>
                            <div className="text-sm text-ruware-kiln-600">已完成练习题</div>
                        </div>
                        <div className="card-warm p-5 text-center">
                            <div className="text-2xl font-bold text-green-600">{totalBankCount || 10}</div>
                            <div className="text-sm text-ruware-kiln-600">题库总题数</div>
                        </div>
                        <div className="card-warm p-5 text-center">
                            <div className="text-2xl font-bold text-purple-600">10</div>
                            <div className="text-sm text-ruware-kiln-600">覆盖课程单元</div>
                        </div>
                        <div className="card-warm p-5 text-center">
                            <div className="text-2xl font-bold text-orange-600">{wrongIds.length}</div>
                            <div className="text-sm text-ruware-kiln-600">错题本待复习</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Wrong Questions Review Banner */}
            {wrongIds.length > 0 && (
                <section className="pb-4">
                    <div className="container-custom">
                        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <div className="font-bold text-ruware-kiln-800">
                                    📕 错题本中有 {wrongIds.length} 道待复习题目
                                </div>
                                <div className="text-xs text-ruware-kiln-600 mt-1">
                                    答对后将自动从错题本移出
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedExercise('wrong')}
                                className="btn-primary text-sm px-5 py-2 whitespace-nowrap"
                            >
                                专项复习错题 →
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* Exercise Types */}
            <section className="py-8 pb-16">
                <div className="container-custom">
                    <h2 className="text-xl font-bold text-ruware-kiln-800 mb-6">选择练习类型</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {exercises.map((exercise) =>
                            exercise.href ? (
                                <Link
                                    key={exercise.id}
                                    href={exercise.href}
                                    className="card card-hover p-8 text-center group cursor-pointer block"
                                >
                                    <div className="w-16 h-16 bg-ruware-sky-100 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                                        {exercise.icon}
                                    </div>
                                    <h3 className="text-lg font-bold text-ruware-kiln-800 mb-2">
                                        {exercise.title}
                                    </h3>
                                    <p className="text-ruware-kiln-600 text-sm mb-4">
                                        {exercise.description}
                                    </p>
                                    <div className="text-xs text-ruware-sky-600 font-medium">
                                        前往学习 →
                                    </div>
                                </Link>
                            ) : (
                                <button
                                    key={exercise.id}
                                    onClick={() => setSelectedExercise(exercise.id)}
                                    className="card card-hover p-8 text-center group cursor-pointer"
                                >
                                    <div className="w-16 h-16 bg-ruware-sky-100 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                                        {exercise.icon}
                                    </div>
                                    <h3 className="text-lg font-bold text-ruware-kiln-800 mb-2">
                                        {exercise.title}
                                    </h3>
                                    <p className="text-ruware-kiln-600 text-sm mb-4">
                                        {exercise.description}
                                    </p>
                                    <div className="text-xs text-ruware-kiln-500">
                                        {exercise.questions} 道练习题
                                    </div>
                                </button>
                            )
                        )}
                    </div>

                    {/* Daily Challenge */}
                    <div className="mt-12 card bg-gradient-to-br from-ruware-sky-500 to-ruware-sky-600 p-8 text-white">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            <div>
                                <div className="inline-block bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold mb-3">
                                    🏆 每日挑战
                                </div>
                                <h2 className="text-2xl font-bold mb-2">
                                    完成今日挑战，检验汝瓷英语掌握度
                                </h2>
                                <p className="opacity-90">
                                    立即开始综合测验或前往互动题库完成配对练习
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedExercise('ruware')}
                                className="bg-white text-ruware-sky-600 px-8 py-4 rounded-xl font-semibold hover:bg-ruware-clay-100 transition-colors duration-200 shadow-lg whitespace-nowrap cursor-pointer"
                            >
                                接受挑战
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
