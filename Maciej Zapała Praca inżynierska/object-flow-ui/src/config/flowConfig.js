import StartNode from '../nodes/StartNode.jsx';
import FinishNode from '../nodes/FinishNode.jsx';
import DeclarationNode from '../nodes/DeclarationNode.jsx';
import AssignNode from '../nodes/AssignNode.jsx';
import DecisionNode from '../nodes/DecisionNode.jsx';
import LoopNode from '../nodes/LoopNode.jsx';
import JoinNode from '../nodes/JoinNode.jsx';

export const nodeTypes = {
    start: StartNode,
    finish: FinishNode,
    declaration: DeclarationNode,
    assign: AssignNode,
    decision: DecisionNode,
    loop: LoopNode,
    join: JoinNode,
};

export const makeInitialNodesForName = (name) => [
    { id: 'start', position: { x: 100, y: 100 }, type: 'start', data: { label: name } },
    { id: 'end', position: { x: 400, y: 100 }, type: 'finish', data: { label: 'Koniec' } },
];

export const initialEdges = [
    { id: 'e1', source: 'start', target: 'end', label: 'kliknij, by dodać węzeł' },
];